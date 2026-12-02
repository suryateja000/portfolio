from typing import Any, Dict, List, Optional
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator
from contextlib import asynccontextmanager
from collections import OrderedDict
import asyncio
import hmac
import os
import logging

from graph import run_chat
from rag import load_all, count_entries, list_topics

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    try:
        base_dir = os.path.dirname(__file__)
        docs_dir = os.path.join(base_dir, "docs")
        
        # Create docs directory if it doesn't exist
        if not os.path.exists(docs_dir):
            os.makedirs(docs_dir)
            logger.warning(f"Created docs directory: {docs_dir}")
        
        load_all(docs_dir)
        entries_count = count_entries()
        logger.info(f"[startup] loaded {entries_count} entries from {docs_dir}")
    except Exception as e:
        logger.error(f"[startup] Error loading docs: {e}")
    
    yield  
    
    logger.info("[shutdown] cleaning up...")


app = FastAPI(
    title="Portfolio Assistant API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://suryateja0.netlify.app",
]
extra_origins = [
    o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()
]
origins = list(dict.fromkeys(default_origins + extra_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Admin-Key"],
)


class ChatRequest(BaseModel):
    query: str = Field(..., description="User question", min_length=1, max_length=500)
    session_id: Optional[str] = Field(None, description="Client session id")

    @model_validator(mode="before")
    @classmethod
    def accept_message_alias(cls, data: Any) -> Any:
        if isinstance(data, dict) and "query" not in data and "message" in data:
            return {**data, "query": data["message"]}
        return data


class ChatResponse(BaseModel):
    response: str = Field(..., description="Assistant answer")
    suggestions: List[str] = Field(default_factory=list, description="Up to 3 follow-up suggestions")


# In-memory session storage (simple bounded cache for Render)
MAX_SESSIONS = 100
MAX_HISTORY_MESSAGES = 20
SESSIONS: OrderedDict[str, List[Dict[str, str]]] = OrderedDict()
SESSIONS_LOCK = asyncio.Lock()


def _require_admin(x_admin_key: Optional[str]) -> None:
    admin_key = os.getenv("ADMIN_API_KEY")
    if not admin_key:
        raise HTTPException(status_code=404, detail="Not found")
    if not x_admin_key or not hmac.compare_digest(x_admin_key, admin_key):
        raise HTTPException(status_code=401, detail="Unauthorized")


def _sanitize_ws(s: str) -> str:
    """Remove non-breaking spaces"""
    return (s or "").replace("\u00A0", " ").strip()


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "status": "ok",
        "message": "Portfolio Assistant API is running",
        "version": "1.0.0"
    }


@app.get("/api/health")
async def health():
    """Health check endpoint"""
    try:
        entries = count_entries()
        async with SESSIONS_LOCK:
            sessions_active = len(SESSIONS)
        return {
            "status": "healthy",
            "entries_loaded": entries,
            "sessions_active": sessions_active
        }
    except Exception:
        logger.exception("Health check failed")
        return {"status": "unhealthy"}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Chat endpoint"""
    try:
        question = _sanitize_ws(req.query)

        if not question:
            raise HTTPException(status_code=400, detail="Question cannot be empty")

        session_id = req.session_id or "default-session"

        async with SESSIONS_LOCK:
            history = list(SESSIONS.get(session_id, []))

        # Run blocking LangGraph/LLM execution off the event loop
        result = await asyncio.to_thread(run_chat, question=question, history=history)

        updated_history = (result.get("history", history) or [])[-MAX_HISTORY_MESSAGES:]

        async with SESSIONS_LOCK:
            if session_id in SESSIONS:
                del SESSIONS[session_id]
            SESSIONS[session_id] = updated_history
            if len(SESSIONS) > MAX_SESSIONS:
                SESSIONS.popitem(last=False)

        answer = result.get("answer", "I apologize, but I couldn't generate a response.")
        suggestions = (result.get("suggestions", []) or [])[:3]

        return ChatResponse(response=answer, suggestions=suggestions)

    except HTTPException:
        raise
    except Exception:
        logger.exception("Chat error")
        raise HTTPException(status_code=500, detail="Internal server error")


@app.get("/api/debug_count")
async def debug_count(x_admin_key: Optional[str] = Header(default=None)):
    """Debug endpoint to check loaded entries"""
    _require_admin(x_admin_key)
    try:
        async with SESSIONS_LOCK:
            sessions_active = len(SESSIONS)
        return {
            "entries": count_entries(),
            "sample_topics": list_topics(),
            "sessions": sessions_active
        }
    except Exception:
        logger.exception("Debug count error")
        raise HTTPException(status_code=500, detail="Internal server error")


@app.get("/api/sessions")
async def get_sessions(x_admin_key: Optional[str] = Header(default=None)):
    """Get active sessions count"""
    _require_admin(x_admin_key)
    async with SESSIONS_LOCK:
        return {
            "active_sessions": len(SESSIONS),
            "session_ids": list(SESSIONS.keys())
        }


@app.delete("/api/sessions/{session_id}")
async def delete_session(session_id: str, x_admin_key: Optional[str] = Header(default=None)):
    """Delete a specific session"""
    _require_admin(x_admin_key)
    async with SESSIONS_LOCK:
        if session_id in SESSIONS:
            del SESSIONS[session_id]
            return {"message": f"Session {session_id} deleted"}
    raise HTTPException(status_code=404, detail="Session not found")
