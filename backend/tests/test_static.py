from fastapi.testclient import TestClient

from backend.app import create_app
from backend.chat_service import ChatService


def test_serves_the_built_ui_alongside_the_api(tmp_path):
    (tmp_path / "index.html").write_text("<title>UI</title>")
    client = TestClient(create_app(ChatService(), static_dir=tmp_path))
    assert "<title>UI</title>" in client.get("/").text
    assert len(client.get("/api/documents").json()) == 5


def test_runs_without_a_built_ui(tmp_path):
    client = TestClient(create_app(ChatService(), static_dir=tmp_path / "missing"))
    assert client.get("/api/documents").status_code == 200
