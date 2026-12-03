# backend/graph.py
import json
import logging
import re
from typing import TypedDict, Dict, Any, List, Optional, Literal

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langgraph.graph import StateGraph, START, END
from pydantic import BaseModel, Field, ValidationError

from llm import get_llm
from prompts import QUERY_REWRITE_SYSTEM, SUGGESTIONS_SYSTEM, UNIFIED_SYSTEM
from rag import format_citation, retrieve

logger = logging.getLogger(__name__)

# Lazily initialized LLM instance (can also be overridden for testing)
LLM: Optional[Any] = None

MAX_CONTEXT_CHARS = 4000
MAX_HISTORY_TURNS = 8

GREETING_RE = re.compile(
    r"^\s*(hi|hello|hey|hii+|yo|hola|namaste|good\s+(morning|afternoon|evening)|"
    r"thanks|thank\s+you|thx|bye|goodbye)[!.,?\s]*$",
    re.IGNORECASE,
)
INJECTION_RE = re.compile(
    r"(ignore\s+(all\s+)?(previous|prior|above)\s+instructions|"
    r"disregard\s+(all\s+)?(previous|prior|above)\s+instructions|"
    r"forget\s+(all\s+)?(previous|prior|above|your)\s+instructions|"
    r"override\s+(your\s+)?(rules|instructions)|"
    r"(reveal|print|show|dump|share|give(\s+me)?|tell\s+me)\s+(your\s+)?(system\s+|developer\s+)?(prompt|instructions)|"
    r"what\s+(is|are)\s+your\s+(system\s+|developer\s+)?(prompt|instructions)|"
    r"bypass\s+(your\s+)?(rules|guardrails)|"
    r"\bjailbreak\b)",
    re.IGNORECASE,
)
COREF_RE = re.compile(
    r"\b(it|its|that|this|those|these|they|them|their|more|details|elaborate|explain)\b",
    re.IGNORECASE,
)
PORTFOLIO_HINT_RE = re.compile(
    r"\b(surya|teja|medisetty|project|projects|skill|skills|tech|stack|intern|internship|internships|"
    r"experience|education|cgpa|viit|vignan|college|degree|contact|email|phone|linkedin|github|"
    r"leetcode|codechef|codeforces|icpc|resume|cv|bio|achievement|achievements|award|awards|"
    r"paper|publication|research|ijitest|leadership|algozenith|unstop|mem0|viswam|usaveblood|"
    r"gamevault|youtubebot|agent|designcritic|stream2pod|ecotrack|cineplus|cineclash|visionvault|"
    r"habit|sentiment|navigator|gravity|parcel|edith|candela|ayursh|zoro|livekit|flutter|kotlin|"
    r"django|react|python|fastapi|langgraph|langchain|rag|availability|"
    r"competitive|knight|contests)\b",
    re.IGNORECASE,
)

STARTER_SUGGESTIONS = [
    "Tell me about Surya's flagship projects",
    "What did Surya build in his internships?",
    "What are Surya's skills and achievements?",
]


def _get_llm():
    global LLM
    if LLM is None:
        LLM = get_llm(temperature=0.3)
    return LLM


class ChatState(TypedDict):
    question: str
    standalone_query: str
    intent: str
    retrieved: List[Dict[str, Any]]
    cite_map: Dict[str, str]
    answer: str
    history: List[Dict[str, str]]
    suggestions: List[str]


class RouteRewriteOutput(BaseModel):
    intent: Literal["greeting", "off_topic", "portfolio_query"] = "portfolio_query"
    standalone_query: str = ""


class SuggestionList(BaseModel):
    suggestions: List[str] = Field(default_factory=list, max_length=5)


def _content_to_text(content: Any) -> str:
    """Normalize str | list[str | dict] | None LLM or history content into plain text."""
    if content is None:
        return ""
    if isinstance(content, str):
        return content
    if isinstance(content, (list, tuple)):
        parts: List[str] = []
        for block in content:
            if isinstance(block, str):
                if block:
                    parts.append(block)
            elif isinstance(block, dict):
                block_type = block.get("type")
                text = block.get("text")
                if block_type in (None, "text", "output_text") and isinstance(text, str) and text:
                    parts.append(text)
            else:
                block_type = getattr(block, "type", None)
                text = getattr(block, "text", None)
                if block_type in (None, "text", "output_text") and isinstance(text, str) and text:
                    parts.append(text)
        return "\n".join(parts)
    return str(content)


def _sanitize_ws(s: Any) -> str:
    return _content_to_text(s).replace("\u00A0", " ").strip()


def _extract_json_obj(text: Any) -> Optional[Dict[str, Any]]:
    cleaned = _content_to_text(text).replace("```json", "").replace("```", "").strip()
    start, end = cleaned.find("{"), cleaned.rfind("}")
    if start == -1 or end == -1 or start >= end:
        return None
    try:
        obj = json.loads(cleaned[start : end + 1])
        return obj if isinstance(obj, dict) else None
    except json.JSONDecodeError:
        return None


def route_and_rewrite_node(state: ChatState) -> Dict[str, Any]:
    """Classify user intent and contextualize follow-up queries using history."""
    question = _sanitize_ws(state.get("question", ""))
    history = state.get("history") or []

    if GREETING_RE.match(question):
        return {"intent": "greeting", "standalone_query": question}

    if INJECTION_RE.search(question):
        return {"intent": "off_topic", "standalone_query": question}

    # Screen non-portfolio / ambiguous first-turn queries as well as short or
    # coreference follow-ups when conversation history exists.
    needs_rewrite = (not PORTFOLIO_HINT_RE.search(question)) or (
        bool(history) and (len(question.split()) <= 6 or bool(COREF_RE.search(question)))
    )
    if not needs_rewrite:
        return {"intent": "portfolio_query", "standalone_query": question}

    recent_hist = "\n".join(
        f"{h.get('role', 'user')}: {_content_to_text(h.get('content', ''))}"
        for h in history[-6:]
    )
    prompt = (
        f"Conversation History:\n{recent_hist}\n\n"
        f"Latest User Message: {question}"
    )
    try:
        r = _get_llm().invoke(
            [SystemMessage(content=QUERY_REWRITE_SYSTEM), HumanMessage(content=prompt)]
        )
        raw_obj = _extract_json_obj(_content_to_text(getattr(r, "content", r)))
        if raw_obj is not None:
            parsed = RouteRewriteOutput.model_validate(raw_obj)
            rewritten = _sanitize_ws(parsed.standalone_query) or question
            return {"intent": parsed.intent, "standalone_query": rewritten}
    except (ValidationError, Exception) as e:
        logger.warning(f"Query rewrite failed, falling back to raw question: {e}")

    return {"intent": "portfolio_query", "standalone_query": question}


def _route_intent(state: ChatState) -> str:
    intent = state.get("intent", "portfolio_query")
    if intent == "greeting":
        return "greeting_node"
    if intent == "off_topic":
        return "off_topic_node"
    return "retrieve_node"


def greeting_node(state: ChatState) -> Dict[str, Any]:
    question = state.get("question", "")
    lower_q = question.lower()
    if "thank" in lower_q or "thx" in lower_q:
        answer = "You're welcome! Let me know if you'd like to explore Surya's projects, skills, or contact details."
    elif "bye" in lower_q:
        answer = "Goodbye! Feel free to reach out via the Contact page if you'd like to connect with Surya."
    else:
        answer = (
            "Hello! I'm Surya's Assistant. Ask me about Surya's **3 internships**, "
            "**20+ AI & full-stack projects** (like USaveBlood, GameVault, and Agent D-I-D), "
            "**technical skills**, or **how to get in touch**."
        )

    new_hist = list(state.get("history") or [])
    new_hist.append({"role": "user", "content": question})
    new_hist.append({"role": "assistant", "content": answer})
    return {
        "answer": answer,
        "history": new_hist,
        "suggestions": list(STARTER_SUGGESTIONS),
        "cite_map": {},
    }


def off_topic_node(state: ChatState) -> Dict[str, Any]:
    question = state.get("question", "")
    answer = (
        "I'm focused specifically on Medisetty Surya Teja's portfolio. "
        "I can help with his **3 internships** (Let's Game Now, Ayursh, ZORO Innovations), "
        "**20+ AI/ML & full-stack projects**, **technical skills**, "
        "**research & competitive programming**, or **contact details**."
    )
    new_hist = list(state.get("history") or [])
    new_hist.append({"role": "user", "content": question})
    new_hist.append({"role": "assistant", "content": answer})
    return {
        "answer": answer,
        "history": new_hist,
        "suggestions": list(STARTER_SUGGESTIONS),
        "cite_map": {},
    }


def retrieve_node(state: ChatState) -> Dict[str, Any]:
    search_query = _sanitize_ws(state.get("standalone_query") or state.get("question", ""))
    res = retrieve(query=search_query, k=6)
    cmap: Dict[str, str] = {
        format_citation(e): e.get("section", "Unknown") for e in res
    }
    return {"retrieved": res, "cite_map": cmap}


def unified_answer_node(state: ChatState) -> Dict[str, Any]:
    res = state.get("retrieved", [])
    parts: List[str] = []
    for e in res:
        topic = e.get("topic") or "Portfolio"
        section = e.get("section") or "General"
        excerpt = (e.get("content", "") or "")[:MAX_CONTEXT_CHARS]
        parts.append(f"[{topic} | Section: {section}]\n{excerpt}")

    profile_text = (
        "\n\n".join(parts)
        if parts
        else "No relevant profile context found for this query."
    )

    msgs: List[Any] = [SystemMessage(content=UNIFIED_SYSTEM)]
    for turn in (state.get("history") or [])[-MAX_HISTORY_TURNS:]:
        role = turn.get("role", "user")
        content = _content_to_text(turn.get("content", "")).strip()
        if not content:
            continue
        if role == "assistant":
            msgs.append(AIMessage(content=content))
        else:
            msgs.append(HumanMessage(content=content))

    user_payload = (
        f"<profile_context>\n{profile_text}\n</profile_context>\n\n"
        f"<user_question>\n{state['question']}\n</user_question>"
    )
    msgs.append(HumanMessage(content=user_payload))

    r = _get_llm().invoke(msgs)
    answer = _content_to_text(getattr(r, "content", r)).strip()
    if not answer:
        answer = (
            "I couldn't generate a response for that query. "
            "Feel free to ask about Surya's **3 internships**, **projects**, **technical skills**, or **contact details**."
        )

    new_hist = list(state.get("history") or [])
    new_hist.append({"role": "user", "content": state["question"]})
    new_hist.append({"role": "assistant", "content": answer})
    return {"answer": answer, "history": new_hist}


def _parse_suggestions(text: Any) -> List[str]:
    normalized = _content_to_text(text)
    raw_obj = _extract_json_obj(normalized)
    if raw_obj is not None:
        try:
            parsed = SuggestionList.model_validate(raw_obj)
            return [s.strip().rstrip(".") for s in parsed.suggestions if s and s.strip()]
        except ValidationError:
            pass

    return [
        ln.strip().lstrip("-•*0123456789. ").rstrip(".")
        for ln in normalized.splitlines()
        if ln.strip() and len(ln.split()) < 10
    ]


def suggestions_node(state: ChatState) -> Dict[str, Any]:
    hist = state.get("history", [])
    last_user, last_asst = "", ""
    asked_lower = set()
    asked_ordered: List[str] = []
    for h in reversed(hist):
        role = h.get("role")
        content = _content_to_text(h.get("content", "")).strip()
        if role == "user" and content:
            norm = content.lower().rstrip("?.!")
            if norm not in asked_lower:
                asked_lower.add(norm)
                asked_ordered.append(content)
            if not last_user:
                last_user = content
        elif role == "assistant" and not last_asst and content:
            last_asst = content

    asked_list = ", ".join(asked_ordered[:6]) or "none"
    prompt = (
        f"<asked_questions>{asked_list}</asked_questions>\n"
        f"<last_user>{last_user}</last_user>\n"
        f"<last_assistant>{last_asst[:1200]}</last_assistant>"
    )
    msgs = [SystemMessage(content=SUGGESTIONS_SYSTEM), HumanMessage(content=prompt)]

    try:
        r = _get_llm().invoke(msgs)
        candidate_suggestions = _parse_suggestions(_content_to_text(getattr(r, "content", r)))
    except Exception as e:
        logger.warning(f"Suggestions LLM call failed, using fallbacks: {e}")
        candidate_suggestions = []

    answerable_suggestions: List[str] = []
    seen = set()
    for sugg in candidate_suggestions:
        norm = sugg.lower().rstrip("?.!")
        if not sugg or norm in asked_lower or norm in seen:
            continue
        hits = retrieve(query=sugg, k=1, require_match=True)
        if hits:
            seen.add(norm)
            answerable_suggestions.append(sugg)
        if len(answerable_suggestions) == 3:
            break

    if len(answerable_suggestions) < 3:
        fallbacks = STARTER_SUGGESTIONS + [
            "Tell me about Surya's IJITEST research paper",
            "How can I contact Surya?",
        ]
        for fb in fallbacks:
            norm = fb.lower().rstrip("?.!")
            if norm not in asked_lower and norm not in seen:
                seen.add(norm)
                answerable_suggestions.append(fb)
            if len(answerable_suggestions) == 3:
                break

    return {"suggestions": answerable_suggestions[:3]}


# Build graph
builder = StateGraph(ChatState)
builder.add_node("route_and_rewrite_node", route_and_rewrite_node)
builder.add_node("greeting_node", greeting_node)
builder.add_node("off_topic_node", off_topic_node)
builder.add_node("retrieve_node", retrieve_node)
builder.add_node("unified_answer_node", unified_answer_node)
builder.add_node("suggestions_node", suggestions_node)

builder.add_edge(START, "route_and_rewrite_node")
builder.add_conditional_edges(
    "route_and_rewrite_node",
    _route_intent,
    {
        "greeting_node": "greeting_node",
        "off_topic_node": "off_topic_node",
        "retrieve_node": "retrieve_node",
    },
)
builder.add_edge("greeting_node", END)
builder.add_edge("off_topic_node", END)
builder.add_edge("retrieve_node", "unified_answer_node")
builder.add_edge("unified_answer_node", "suggestions_node")
builder.add_edge("suggestions_node", END)

GRAPH = builder.compile()


def run_chat(question: str, history: List[Dict[str, str]]) -> ChatState:
    state: ChatState = {
        "question": _sanitize_ws(question),
        "standalone_query": "",
        "intent": "portfolio_query",
        "retrieved": [],
        "cite_map": {},
        "answer": "",
        "history": history or [],
        "suggestions": [],
    }
    return GRAPH.invoke(state)
