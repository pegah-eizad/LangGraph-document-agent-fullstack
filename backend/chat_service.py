import logging
import os
import sys
import uuid
from pathlib import Path
from textwrap import dedent
from threading import Lock
from typing import Any, Callable, Dict, List, Optional

from dotenv import load_dotenv
from langchain_core.messages import ToolMessage

from backend.rate_limit import RateLimiter

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))

from assistant import DocumentAssistant
from retrieval import SimulatedRetriever
from schemas import SessionState

logger = logging.getLogger("uvicorn.error")


class MissingApiKeyError(Exception):
    pass


class UnknownSessionError(Exception):
    pass


class AgentError(Exception):
    pass


def build_assistant() -> DocumentAssistant:
    load_dotenv(ROOT / ".env")
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise MissingApiKeyError
    return DocumentAssistant(
        openai_api_key=api_key,
        model_name=os.getenv("MODEL_NAME") or "gpt-4o",
        temperature=float(os.getenv("TEMPERATURE") or 0.1),
    )


class ChatService:
    def __init__(
        self,
        assistant_factory: Callable[[], Any] = build_assistant,
        rate_limiter: Optional[RateLimiter] = None,
    ):
        self._rate_limiter = rate_limiter or RateLimiter()
        self._assistant_factory = assistant_factory
        self._assistant: Optional[Any] = None
        self._retriever = SimulatedRetriever()
        self._sessions: Dict[str, SessionState] = {}
        self._lock = Lock()

    def list_documents(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": doc.doc_id,
                "title": doc.title,
                "type": doc.doc_type,
                "amount": self._retriever._get_document_amount(doc),
                "content": dedent(doc.content).strip(),
            }
            for doc in self._retriever.documents.values()
        ]

    def create_session(self) -> str:
        session_id = str(uuid.uuid4())
        self._sessions[session_id] = SessionState(session_id=session_id, user_id="web_user")
        return session_id

    def send_message(self, session_id: str, message: str) -> Dict[str, Any]:
        session = self._sessions.get(session_id)
        if session is None:
            raise UnknownSessionError
        self._rate_limiter.hit()

        with self._lock:
            if self._assistant is None:
                self._assistant = self._assistant_factory()
            assistant = self._assistant
            assistant.current_session = session
            earlier_tool_calls = self._count_tool_calls(assistant, session_id)
            result = assistant.process_message(message)

        if not result["success"] or not result.get("response"):
            logger.error("Agent failed: %s", result.get("error", "empty response"))
            raise AgentError

        intent = result.get("intent")
        return {
            "response": result["response"],
            "intent": intent["intent_type"] if intent else None,
            "sources": result.get("sources") or [],
            "tools_used": result.get("tools_used", [])[earlier_tool_calls:],
            "summary": result.get("summary") or None,
        }

    @staticmethod
    def _count_tool_calls(assistant: Any, session_id: str) -> int:
        state = assistant.workflow.get_state({"configurable": {"thread_id": session_id}}).values
        return sum(isinstance(message, ToolMessage) for message in state.get("messages", []))
