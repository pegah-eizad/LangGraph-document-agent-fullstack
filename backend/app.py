from pathlib import Path
from typing import Annotated, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, StringConstraints

from backend.chat_service import ROOT, AgentError, ChatService, MissingApiKeyError, UnknownSessionError
from backend.rate_limit import RateLimitError

UI_DIR = ROOT / "frontend" / "dist"


class DocumentOut(BaseModel):
    id: str
    title: str
    type: str
    amount: Optional[float]
    content: str


class SessionOut(BaseModel):
    session_id: str


class MessageIn(BaseModel):
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class MessageOut(BaseModel):
    response: str
    intent: Optional[str]
    sources: List[str]
    tools_used: List[str]
    summary: Optional[str]


def create_app(service: Optional[ChatService] = None, static_dir: Path = UI_DIR) -> FastAPI:
    app = FastAPI(title="Document Assistant API")
    chat = service or ChatService()

    @app.get("/api/documents", response_model=List[DocumentOut])
    def list_documents():
        return chat.list_documents()

    @app.post("/api/sessions", response_model=SessionOut, status_code=201)
    def create_session():
        return {"session_id": chat.create_session()}

    @app.post("/api/sessions/{session_id}/messages", response_model=MessageOut)
    def send_message(session_id: str, body: MessageIn):
        try:
            return chat.send_message(session_id, body.message)
        except UnknownSessionError:
            raise HTTPException(404, "This chat ended when the server restarted. Try again to start a new one.")
        except RateLimitError as error:
            raise HTTPException(429, str(error))
        except MissingApiKeyError:
            raise HTTPException(503, "Add OPENAI_API_KEY to the .env file, then restart the server.")
        except AgentError:
            raise HTTPException(502, "The assistant couldn't answer. Check the server log for details, then try again.")

    if static_dir.is_dir():
        app.mount("/", StaticFiles(directory=static_dir, html=True))

    return app


app = create_app()
