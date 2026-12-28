from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from langchain_core.messages import ToolMessage

from backend.app import create_app
from backend.chat_service import ChatService, MissingApiKeyError
from backend.rate_limit import RateLimiter


class FakeAssistant:
    def __init__(self):
        self.current_session = None
        self.tools = {}
        self.fail = False
        self.workflow = SimpleNamespace(get_state=self.get_state)

    def get_state(self, config):
        tools = self.tools.get(config["configurable"]["thread_id"], [])
        messages = [ToolMessage(content="", name=name, tool_call_id=str(i)) for i, name in enumerate(tools)]
        return SimpleNamespace(values={"messages": messages})

    def process_message(self, text):
        if self.fail:
            return {"success": False, "error": "secret detail", "response": None}
        session_id = self.current_session.session_id
        self.tools.setdefault(session_id, []).append(f"tool_for_{text}")
        return {
            "success": True,
            "response": f"{session_id}:{text}",
            "intent": {"intent_type": "qa", "confidence": 1, "reasoning": ""},
            "tools_used": list(self.tools[session_id]),
            "sources": ["INV-001"],
            "summary": "A summary",
        }


@pytest.fixture
def assistant():
    return FakeAssistant()


@pytest.fixture
def client(assistant):
    return TestClient(create_app(ChatService(lambda: assistant)))


def new_session(client):
    return client.post("/api/sessions").json()["session_id"]


def send(client, session_id, message):
    return client.post(f"/api/sessions/{session_id}/messages", json={"message": message})


def test_lists_documents(client):
    documents = {doc["id"]: doc for doc in client.get("/api/documents").json()}
    assert len(documents) == 5
    assert documents["INV-002"]["amount"] == 69300
    assert documents["INV-001"]["amount"] == 22000
    assert documents["INV-001"]["content"].startswith("Invoice #12345\nDate:")


def test_returns_answer_with_metadata(client):
    session_id = new_session(client)
    assert send(client, session_id, "  hi ").json() == {
        "response": f"{session_id}:hi",
        "intent": "qa",
        "sources": ["INV-001"],
        "tools_used": ["tool_for_hi"],
        "summary": "A summary",
    }


def test_reports_only_tools_from_the_current_turn(client):
    session_id = new_session(client)
    send(client, session_id, "one")
    assert send(client, session_id, "two").json()["tools_used"] == ["tool_for_two"]


def test_keeps_sessions_separate(client):
    first, second = new_session(client), new_session(client)
    send(client, first, "a")
    assert send(client, second, "b").json()["response"] == f"{second}:b"
    assert send(client, first, "c").json()["response"] == f"{first}:c"


def test_unknown_session(client):
    assert send(client, "missing", "hi").status_code == 404


@pytest.mark.parametrize("message", ["", "   ", "x" * 4001])
def test_rejects_invalid_messages(client, message):
    assert send(client, new_session(client), message).status_code == 422


def test_agent_failure_hides_details(client, assistant):
    assistant.fail = True
    response = send(client, new_session(client), "hi")
    assert response.status_code == 502
    assert "secret" not in response.text


def test_missing_api_key():
    def factory():
        raise MissingApiKeyError

    client = TestClient(create_app(ChatService(factory)))
    assert client.get("/api/documents").status_code == 200
    assert send(client, new_session(client), "hi").status_code == 503


def test_rate_limit_ignores_unknown_sessions(assistant):
    service = ChatService(lambda: assistant, RateLimiter(per_minute=1))
    client = TestClient(create_app(service))
    session_id = new_session(client)
    assert send(client, "missing", "hi").status_code == 404
    assert send(client, session_id, "hi").status_code == 200
    response = send(client, session_id, "again")
    assert response.status_code == 429
    assert "Wait a minute" in response.json()["detail"]
