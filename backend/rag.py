import os
import re
import glob
import json
import math
import logging
from collections import Counter
from typing import List, Dict, Any

import PyPDF2

logger = logging.getLogger(__name__)

ALL_ENTRIES: List[Dict[str, Any]] = []
_IDF_CACHE: Dict[str, float] = {}
_AVG_DOC_LEN: float = 1.0

ENTRY_SPLIT = re.compile(r"(?m)^\s*##\s+ENTRY_\d+\s*$")
TOKEN_RE = re.compile(r"[a-z0-9#+\-]+")

# Domain synonyms / query expansion for portfolio retrieval
QUERY_ALIASES: Dict[str, List[str]] = {
    "cv": ["resume", "about", "education", "experience"],
    "resume": ["cv", "about", "education", "experience"],
    "bio": ["about", "profile", "education"],
    "background": ["about", "education", "experience"],
    "work": ["experience", "projects", "internship", "internships"],
    "internship": ["internships", "experience", "zoro", "ayursh", "gamevault", "youtubebot", "django", "flutter"],
    "internships": ["internship", "experience", "zoro", "ayursh", "gamevault", "youtubebot", "django", "flutter"],
    "experience": ["internship", "internships", "work", "ayursh", "zoro"],
    "project": ["projects", "featured", "usaveblood", "gamevault", "agent"],
    "projects": ["project", "featured", "usaveblood", "gamevault", "agent"],
    "stack": ["skills", "technologies", "backend", "frontend"],
    "tech": ["skills", "technologies", "tools"],
    "ai": ["llm", "langgraph", "langchain", "rag", "gemini", "ml", "mem0", "voice"],
    "ml": ["machine", "learning", "ai", "tensorflow", "keras", "reinforcement"],
    "voice": ["usaveblood", "livekit", "assemblyai", "cartesia", "tts", "stt", "stream2pod"],
    "livekit": ["usaveblood", "voice", "realtime"],
    "flutter": ["ayursh", "kotlin", "mobile"],
    "kotlin": ["ayursh", "flutter", "mobile"],
    "django": ["ayursh", "backend", "mongodb", "python"],
    "paper": ["publication", "research", "ijitest", "reinforcement", "achievements"],
    "publication": ["paper", "research", "ijitest", "reinforcement", "achievements"],
    "research": ["publication", "paper", "ijitest", "reinforcement"],
    "icpc": ["competitive", "codeforces", "amritapuri", "team", "rjs", "achievements"],
    "mem0": ["agent", "d-i-d", "startup", "leadership", "memory"],
    "cgpa": ["education", "viit", "b.tech", "vignan", "profile"],
    "viit": ["education", "vignan", "cgpa", "algozenith", "unstop"],
    "usaveblood": ["voice", "blood", "livekit", "gemini", "assemblyai", "cartesia"],
    "gamevault": ["react", "native", "expo", "shopify", "internship"],
    "youtubebot": ["esports", "youtube", "leaderboard", "internship"],
    "designcritic": ["wcag", "rag", "langgraph", "guidelines"],
    "stream2pod": ["youtube", "podcast", "gemini", "tts"],
    "agent": ["d-i-d", "langgraph", "mem0", "multi-agent"],
    "cp": ["competitive", "leetcode", "codechef", "codeforces", "icpc", "algozenith"],
    "competitive": ["leetcode", "codechef", "codeforces", "icpc", "algozenith", "achievements"],
    "contact": ["email", "github", "linkedin", "phone"],
    "reach": ["contact", "email", "linkedin"],
    "hire": ["contact", "resume", "skills", "experience"],
    "awards": ["achievements", "competitive", "leetcode", "codechef", "ijitest", "icpc"],
}

GENERIC_QUERY_TOKENS = {
    "surya", "teja", "medisetty", "surya's", "portfolio", "tell", "about",
    "what", "which", "who", "whom", "whose", "how", "when", "where", "why",
    "does", "did", "do", "can", "could", "would", "should", "will", "his",
    "her", "your", "you", "the", "and", "for", "with", "from", "into",
    "are", "is", "am", "was", "were", "be", "been", "being", "have", "has",
    "had", "me", "my", "we", "he", "she", "it", "its", "they", "them",
    "their", "this", "that", "these", "those", "of", "in", "on", "at", "to",
    "by", "an", "as", "or", "if", "so", "no", "not", "but", "all", "more",
    "some", "any", "give", "show", "know", "explain", "describe", "use",
    "used", "using", "there", "here", "than", "then", "also", "just",
    "expected", "favorite", "colour", "color", "salary", "compensation",
}


def _strip_bom_newlines(text: str) -> str:
    return text.replace("\r\n", "\n").replace("\r", "\n").lstrip("\ufeff")


def _fix_trailing_commas(text: str) -> str:
    return re.sub(r",\s*(\}|\])", r"\1", text)


def _jsonish_load(text: str):
    try:
        return json.loads(text)
    except Exception:
        pass
    try:
        return json.loads(_fix_trailing_commas(text))
    except Exception:
        return None


def _tokenize(text: str) -> List[str]:
    normalized = re.sub(r"(?<=[a-z])\.(?=[a-z])", "", (text or "").lower())
    return [
        w for w in TOKEN_RE.findall(normalized)
        if len(w) > 1 or w == "c"
    ]


def _mk_entry(
    topic: str,
    section: str,
    system: str,
    tags: List[str],
    content: str,
    source_url: str = "",
) -> Dict[str, Any]:
    return {
        "source_url": source_url or "",
        "section": section or "",
        "system": system or "",
        "topic": topic or "",
        "tags": tags or [],
        "content": (content or "").strip(),
    }


def _flatten_list(values) -> List[str]:
    return [v if isinstance(v, str) else str(v) for v in (values or [])]


def _dedupe_tags(tags: List[str]) -> List[str]:
    seen = set()
    out = []
    for t in tags:
        clean = (t or "").strip()
        low = clean.lower()
        if clean and low not in seen:
            seen.add(low)
            out.append(clean)
    return out


def _entries_from_about(data: Dict[str, Any], path: str) -> List[Dict[str, Any]]:
    """Parse about.txt into semantic chunks so no profile section is truncated."""
    entries: List[Dict[str, Any]] = []

    profile_fields = {
        k: data[k]
        for k in ("name", "preferred_name", "title", "location", "languages_spoken", "bio", "availability", "education")
        if k in data
    }
    if profile_fields:
        name = data.get("name", "")
        title = data.get("title", "")
        tags = [
            "about", "profile", "bio", "education", "cgpa", "viit", "vignan",
            "b.tech", "location", "availability", "resume",
        ]
        if name:
            tags.extend([name] + _tokenize(name))
        if title:
            tags.append(title)
        entries.append(
            _mk_entry(
                topic="Profile & Education",
                section="Profile",
                system="Portfolio",
                tags=_dedupe_tags(tags),
                content=json.dumps(profile_fields, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    experience = data.get("experience")
    if experience:
        exp_tags = [
            "experience", "internship", "internships", "work", "career",
            "let's game now", "lets game now", "ayursh", "zoro innovations", "zoro",
            "gamevault", "youtubebot", "django", "flutter", "kotlin", "react native",
            "expo", "shopify", "backend", "sde",
        ]
        entries.append(
            _mk_entry(
                topic="Internships & Work Experience",
                section="Experience",
                system="Portfolio",
                tags=_dedupe_tags(exp_tags),
                content=json.dumps({"experience": experience}, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    featured = data.get("featured_projects")
    if featured:
        feat_tags = ["featured", "flagship", "projects", "project"]
        for proj in featured:
            if isinstance(proj, dict) and proj.get("name"):
                feat_tags.append(proj["name"])
                feat_tags.extend(_tokenize(proj["name"]))
        entries.append(
            _mk_entry(
                topic="Featured Projects Overview",
                section="Projects",
                system="Portfolio",
                tags=_dedupe_tags(feat_tags),
                content=json.dumps({"featured_projects": featured}, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    leadership = data.get("leadership_and_programs")
    if leadership:
        lead_tags = [
            "leadership", "programs", "algozenith", "cp lead", "unstop",
            "tech lead", "viswam", "summer of ai", "telugu", "mem0",
            "startup program", "viit",
        ]
        entries.append(
            _mk_entry(
                topic="Leadership & Programs",
                section="Leadership",
                system="Portfolio",
                tags=_dedupe_tags(lead_tags),
                content=json.dumps({"leadership_and_programs": leadership}, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    achievements = data.get("achievements")
    if achievements:
        ach_tags = [
            "achievements", "awards", "publication", "research", "paper",
            "ijitest", "deep reinforcement learning", "leetcode", "knight", "1880",
            "codechef", "3-star", "1700", "codeforces", "contests",
            "hackwithinfy", "ai for bharat", "hack2skill", "icpc",
            "amritapuri", "team rjs",
        ]
        entries.append(
            _mk_entry(
                topic="Achievements & Research Publication",
                section="Achievements",
                system="Portfolio",
                tags=_dedupe_tags(ach_tags),
                content=json.dumps({"achievements": achievements}, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    contact = data.get("contact_info")
    if contact:
        contact_tags = [
            "contact", "email", "phone", "portfolio", "linkedin",
            "github", "codechef", "leetcode", "reach", "hire", "links",
        ]
        entries.append(
            _mk_entry(
                topic="Contact Information",
                section="Contact",
                system="Portfolio",
                tags=_dedupe_tags(contact_tags),
                content=json.dumps({"contact_info": contact}, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    if not entries:
        entries.append(
            _mk_entry(
                topic=data.get("title") or data.get("name") or "About",
                section="Profile",
                system="Portfolio",
                tags=["about", "profile"],
                content=json.dumps(data, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )
    return entries


def _entries_from_skills(data: Dict[str, Any], path: str) -> List[Dict[str, Any]]:
    """Parse skills.txt into semantic chunks for technical stack, CP, and competencies."""
    entries: List[Dict[str, Any]] = []

    tech = data.get("technical_skills", {})
    if tech:
        tech_tags = ["skills", "technical", "stack", "tech"]
        if isinstance(tech, dict):
            tech_tags.extend(tech.keys())
            for vals in tech.values():
                if isinstance(vals, list):
                    for v in vals:
                        tech_tags.append(str(v))
        entries.append(
            _mk_entry(
                topic="Technical Skills",
                section="Capabilities",
                system="Portfolio",
                tags=_dedupe_tags(tech_tags),
                content=json.dumps({"technical_skills": tech}, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    cp = data.get("competitive_programming")
    if cp:
        cp_tags = [
            "competitive", "programming", "cp", "leetcode", "knight", "1880",
            "codechef", "3-star", "1700", "codeforces", "icpc", "amritapuri",
            "team rjs", "contests", "achievements", "ijitest", "publication",
            "mem0", "hackwithinfy", "sih", "algozenith",
        ]
        entries.append(
            _mk_entry(
                topic="Competitive Programming & Achievements",
                section="Competitive Programming",
                system="Portfolio",
                tags=_dedupe_tags(cp_tags),
                content=json.dumps({"competitive_programming": cp}, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    comp_fields = {
        k: data[k]
        for k in ("core_competencies", "interests", "education")
        if k in data
    }
    if comp_fields:
        comp_tags = [
            "competencies", "core competencies", "interests", "dsa", "oop",
            "multi-agent", "voice ai", "rag", "debugging", "screenwriting",
            "blender", "gsap",
        ]
        entries.append(
            _mk_entry(
                topic="Core Competencies & Interests",
                section="Capabilities",
                system="Portfolio",
                tags=_dedupe_tags(comp_tags),
                content=json.dumps(comp_fields, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )

    if not entries:
        entries.append(
            _mk_entry(
                topic="Skills",
                section="Capabilities",
                system="Portfolio",
                tags=["skills", "technical", "stack"],
                content=json.dumps(data, indent=2, ensure_ascii=False),
                source_url=path,
            )
        )
    return entries


def _entries_from_projects(data: Dict[str, Any], path: str) -> List[Dict[str, Any]]:
    entries = []
    projects = data.get("projects", []) or []
    for idx, proj in enumerate(projects):
        name = proj.get("name") or "Project"
        category = proj.get("category") or ""
        date = proj.get("date") or ""
        desc = proj.get("description") or ""
        techs = _flatten_list(proj.get("technologies", []))
        feats = _flatten_list(proj.get("key_features", []))
        links = []
        live_url = proj.get("liveUrl") or ""
        github_url = proj.get("githubUrl") or ""
        if live_url and live_url != "#":
            links.append(f"Live: {live_url}")
        if github_url and github_url != "#":
            links.append(f"GitHub: {github_url}")

        parts = []
        meta = " | ".join(p for p in (category, date) if p)
        if meta:
            parts.append(f"Category/Date: {meta}")
        if desc:
            parts.append(desc)
        if techs:
            parts.append("Technologies: " + ", ".join(techs))
        if feats:
            parts.append("Features: " + ", ".join(feats))
        if links:
            parts.append("Links: " + " | ".join(links))

        content = "\n".join(p for p in parts if p)
        tags = ["project", "projects"]
        if idx < 6:
            tags.extend(["featured", "flagship"])
        tags.append(name)
        if "(" in name and ")" in name:
            base_name = name.split("(", 1)[0].strip()
            paren_name = name.split("(", 1)[1].rsplit(")", 1)[0].strip()
            if base_name:
                tags.append(base_name)
            if paren_name:
                tags.append(paren_name)
        tags.extend(_tokenize(name))
        if category:
            tags.append(category)
            tags.extend(_tokenize(category))
        tags.extend(techs)
        tags.extend(feats)
        entries.append(
            _mk_entry(
                topic=name,
                section="Projects",
                system="Portfolio",
                tags=_dedupe_tags(tags),
                content=content,
                source_url=path,
            )
        )
    if not entries:
        entries.append(
            _mk_entry(
                topic="Projects",
                section="Projects",
                system="Portfolio",
                tags=["projects"],
                content=json.dumps(data, ensure_ascii=False),
                source_url=path,
            )
        )
    return entries


def parse_file(filepath: str) -> List[Dict[str, Any]]:
    with open(filepath, "r", encoding="utf-8") as f:
        raw = f.read()
    text = _strip_bom_newlines(raw)

    blocks = ENTRY_SPLIT.split(text)[1:]
    if blocks:
        entries: List[Dict[str, Any]] = []
        for block in blocks:
            lines = [ln.strip() for ln in block.strip().split("\n") if ln.strip()]
            entry = {"source_url": "", "section": "", "system": "", "topic": "", "tags": [], "content": ""}
            content_lines = []
            for line in lines:
                if line.startswith("SOURCE_URL:"):
                    entry["source_url"] = line.split("SOURCE_URL:", 1)[1].strip()
                elif line.startswith("SECTION:"):
                    entry["section"] = line.split("SECTION:", 1)[1].strip()
                elif line.startswith("SYSTEM:"):
                    entry["system"] = line.split("SYSTEM:", 1)[1].strip()
                elif line.startswith("TOPIC:"):
                    entry["topic"] = line.split("TOPIC:", 1)[1].strip()
                elif line.startswith("RETRIEVAL_TAGS:"):
                    rawtags = line.split("RETRIEVAL_TAGS:", 1)[1].strip()
                    entry["tags"] = [t.strip() for t in rawtags.split(",") if t.strip()]
                else:
                    content_lines.append(line)
            entry["content"] = "\n".join(content_lines).strip()
            if entry["content"]:
                entries.append(entry)
        return entries

    jsonish = _jsonish_load(text)
    if isinstance(jsonish, dict):
        lower_keys = {k.lower() for k in jsonish.keys()}
        fname = os.path.splitext(os.path.basename(filepath))[0].lower()
        if fname == "about":
            return _entries_from_about(jsonish, filepath)
        if fname == "skills":
            return _entries_from_skills(jsonish, filepath)
        if fname == "projects" or "projects" in lower_keys:
            return _entries_from_projects(jsonish, filepath)
        if "technical_skills" in lower_keys:
            return _entries_from_skills(jsonish, filepath)
        return _entries_from_about(jsonish, filepath)

    filename = os.path.splitext(os.path.basename(filepath))[0]
    topic = filename
    tags = [filename]
    lines = text.split("\n")
    if lines and lines[0].startswith("# "):
        topic = lines[0][2:].strip() or topic
    return [_mk_entry(topic=topic, section="Profile", system="Portfolio", tags=tags, content=text, source_url=filepath)]


def parse_pdf(filepath: str) -> List[Dict[str, Any]]:
    try:
        with open(filepath, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            text = ""
            for page in reader.pages:
                text += (page.extract_text() or "") + "\n"

        filename = os.path.splitext(os.path.basename(filepath))[0]
        return [
            _mk_entry(
                topic=filename,
                section="Resume",
                system="Portfolio",
                tags=["resume", "pdf", filename],
                content=text,
                source_url=filepath,
            )
        ]
    except Exception as e:
        logger.warning(f"Error parsing PDF {filepath}: {e}")
        return []


def _build_index() -> None:
    """Precompute BM25 IDF weights and per-entry token statistics."""
    global _IDF_CACHE, _AVG_DOC_LEN
    _IDF_CACHE = {}
    if not ALL_ENTRIES:
        _AVG_DOC_LEN = 1.0
        return

    doc_freq: Counter = Counter()
    total_len = 0
    for e in ALL_ENTRIES:
        blob = " ".join([
            e.get("system", ""),
            e.get("section", ""),
            e.get("topic", ""),
            " ".join(e.get("tags", [])),
            e.get("content", ""),
        ])
        tokens = _tokenize(blob)
        e["_tf"] = Counter(tokens)
        e["_len"] = len(tokens)
        total_len += len(tokens)
        for tok in set(tokens):
            doc_freq[tok] += 1

    n_docs = len(ALL_ENTRIES)
    _AVG_DOC_LEN = max(1.0, total_len / n_docs)
    for tok, df in doc_freq.items():
        _IDF_CACHE[tok] = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))


def load_all(docs_dir: str) -> None:
    global ALL_ENTRIES
    ALL_ENTRIES = []
    paths = []
    for ext in ("*.md", "*.txt", "*.pdf"):
        paths.extend(glob.glob(os.path.join(docs_dir, ext)))
    for p in sorted(paths):
        if p.endswith(".pdf"):
            ALL_ENTRIES.extend(parse_pdf(p))
        else:
            ALL_ENTRIES.extend(parse_file(p))
    ALL_ENTRIES = [e for e in ALL_ENTRIES if (e.get("content") or "").strip()]
    _build_index()


def _token_in_text(token: str, text: str) -> bool:
    if not token or not text:
        return False
    return bool(re.search(rf"(?<![a-z0-9]){re.escape(token)}(?![a-z0-9#+])", text))


def _expand_query_tokens(tokens: List[str]) -> List[str]:
    expanded = list(tokens)
    seen = set(tokens)
    for tok in tokens:
        for alias in QUERY_ALIASES.get(tok, []):
            if alias not in seen:
                seen.add(alias)
                expanded.append(alias)
    return expanded


def retrieve(query: str, k: int = 8, require_match: bool = False) -> List[Dict[str, Any]]:
    """Retrieve top-k entries using field-weighted BM25 + tag/topic boosting."""
    if not ALL_ENTRIES:
        return []
    if not _IDF_CACHE and ALL_ENTRIES:
        _build_index()

    q = (query or "").lower().strip()
    base_tokens = _tokenize(q)
    if require_match:
        base_tokens = [t for t in base_tokens if t not in GENERIC_QUERY_TOKENS]
        if not base_tokens:
            return []
    expanded_tokens = _expand_query_tokens(base_tokens)
    k1 = 1.5
    b = 0.25

    scored = []
    for e in ALL_ENTRIES:
        score = 0.0
        sys_val = (e.get("system") or "").lower()
        topic_val = (e.get("topic") or "").lower()
        section_val = (e.get("section") or "").lower()

        if sys_val and sys_val not in GENERIC_QUERY_TOKENS and _token_in_text(sys_val, q):
            score += 4.0
        if topic_val and topic_val not in GENERIC_QUERY_TOKENS and _token_in_text(topic_val, q):
            score += 6.0
        if section_val and section_val not in GENERIC_QUERY_TOKENS and _token_in_text(section_val, q):
            score += 2.5

        for t in e.get("tags", []):
            tag_val = (t or "").lower()
            if require_match and tag_val in GENERIC_QUERY_TOKENS:
                continue
            if tag_val and _token_in_text(tag_val, q):
                score += 3.5

        tf_map: Counter = e.get("_tf") or Counter()
        doc_len: int = e.get("_len") or 1
        for tok in expanded_tokens:
            tf = tf_map.get(tok, 0)
            if tf <= 0:
                continue
            idf = _IDF_CACHE.get(tok, 0.5)
            denom = tf + k1 * (1.0 - b + b * (doc_len / _AVG_DOC_LEN))
            bm25 = idf * ((tf * (k1 + 1.0)) / denom)
            # Base query tokens carry full weight; expanded aliases carry 0.6x weight
            weight = 1.0 if tok in base_tokens else 0.6
            score += bm25 * weight

        scored.append((score, e))

    scored.sort(key=lambda x: x[0], reverse=True)
    min_score = 1.5 if require_match else 0.0
    hits = [e for s, e in scored[:k] if s > min_score]
    if not hits and not require_match:
        hits = [e for _, e in scored[:k]]
    return hits


def format_citation(e: Dict[str, Any]) -> str:
    topic = e.get("topic") or "Untitled"
    section = e.get("section") or "Unknown"
    src = e.get("source_url") or "Unknown"
    if src != "Unknown":
        src = os.path.basename(src) or src
    return f"{topic} | {section} | {src}"


def count_entries() -> int:
    return len(ALL_ENTRIES)


def list_topics(n: int = 10) -> List[str]:
    return [e.get("topic", "") for e in ALL_ENTRIES[:n]]
