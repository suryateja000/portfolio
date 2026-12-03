# Surya Teja — Developer Portfolio & AI RAG Assistant

[![Live Site](https://img.shields.io/badge/Live-suryateja0.netlify.app-0ea5e9?style=for-the-badge)](https://suryateja0.netlify.app)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![LangGraph](https://img.shields.io/badge/LangGraph-1.0-1c3c3c?style=for-the-badge)](https://langchain-ai.github.io/langgraph/)

A full-stack personal developer portfolio featuring an interactive UI, dark/light theming, EmailJS contact integration, and a **LangGraph + Gemini RAG AI assistant** with automatic client-side BM25 fallback when the backend is offline.

---

## Architecture

```mermaid
flowchart LR
    User["Visitor Browser"] --> UI["React Frontend (frontend/)"]
    UI -->|GET /api/health, POST /api/chat| API["FastAPI Server (backend/main.py)"]
    UI -.->|Offline Fallback| LocalRAG["Local BM25 Search (knowledgeBase.js)"]
    API --> Graph["LangGraph Workflow (backend/graph.py)"]
    Graph --> Retriever["In-Memory RAG (backend/rag.py)"]
    Retriever --> Docs["Knowledge Docs (backend/docs/*.txt)"]
    Graph --> Gemini["Google Gemini (gemini-2.5-flash)"]
    UI -->|Contact Form| EmailJS["EmailJS"]
```

---

## Project Structure

```text
portfolio/
├── frontend/                  # React SPA (portfolio UI + chatbot client)
│   ├── public/                # HTML, manifest, robots.txt, sitemap.xml, Netlify _headers/_redirects
│   ├── src/
│   │   ├── components/        # Layout, Chatbot, ThemeToggle
│   │   ├── data/              # knowledgeBase.js, ragEngine.js (API client + BM25 fallback)
│   │   ├── images/            # Project & UI assets
│   │   ├── pages/             # Home, Skills, Projects, Contact
│   │   ├── styles/            # Modular CSS + responsive & theme variables
│   │   └── utils/             # usePageSEO.js
│   ├── .env.example           # Frontend environment variable template
│   └── package.json
├── backend/                   # FastAPI + LangGraph RAG service
│   ├── docs/                  # Knowledge base documents (about.txt, projects.txt, skills.txt)
│   ├── graph.py               # LangGraph state machine (answer + follow-up suggestions)
│   ├── llm.py                 # Gemini LLM loader
│   ├── main.py                # FastAPI app, CORS, health/chat/session endpoints
│   ├── prompts.py             # System prompts
│   ├── rag.py                 # Document parser & keyword/tag retriever
│   └── requirements.txt
├── .gitignore
└── README.md
```

---

## Features

- **Interactive Portfolio Pages:** Home (with resume download & AI assistant CTA), Skills, Projects (with live demo & GitHub links), and Contact.
- **AI Portfolio Assistant:**
  - Connects to the FastAPI + LangGraph backend (`POST /api/chat`) for grounded answers and follow-up suggestions.
  - Monitors backend availability (`GET /api/health`) and automatically falls back to local BM25 retrieval over `knowledgeBase.js` when offline.
- **Accessibility & SEO:** Keyboard-navigable controls, ARIA labels/live regions, dynamic per-page meta tags (`usePageSEO`), `sitemap.xml`, `robots.txt`, and `llms.txt`.
- **Security Hardening:** Zero client-side LLM API keys, bounded session history, `ADMIN_API_KEY` protection on debug/session management endpoints, and CSP/HSTS headers in `public/_headers`.

---

## Local Development

### 1. Backend Setup (`backend/`)

**Prerequisites:** Python 3.10+ and a Google Gemini API key.

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env`:

```env
GOOGLE_API_KEY=your_gemini_api_key
# Optional: enable admin endpoints (/api/debug_count, /api/sessions)
ADMIN_API_KEY=your_admin_secret
# Optional: comma-separated extra CORS origins
CORS_ORIGINS=http://localhost:3000
```

Start the API server:

```bash
uvicorn main:app --reload --port 8000
```

### 2. Frontend Setup (`frontend/`)

**Prerequisites:** Node.js 18+ and npm.

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_EMAILJS_SERVICE_ID=your_service_id
REACT_APP_EMAILJS_TEMPLATE_ID=your_template_id
REACT_APP_EMAILJS_PUBLIC_KEY=your_public_key
```

Start the development server:

```bash
npm start
```

The app runs at `http://localhost:3000` and connects to the backend at `http://localhost:8000`.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Basic service status |
| `GET` | `/api/health` | Public | Health check and loaded knowledge entry count |
| `POST` | `/api/chat` | Public | Query the RAG assistant (`{ "query": "...", "session_id": "..." }`) |
| `GET` | `/api/debug_count` | `X-Admin-Key` | Returns loaded entry count and topics |
| `GET` | `/api/sessions` | `X-Admin-Key` | Lists active session IDs |
| `DELETE` | `/api/sessions/{session_id}` | `X-Admin-Key` | Clears a specific session's history |

---

## Testing & Production Build

### Frontend

```bash
cd frontend
npm test -- --watchAll=false
npm run build
```

On Windows, you can also run `npm run build:win`.

### Backend

```bash
cd backend
python -m py_compile main.py graph.py llm.py prompts.py rag.py
```

---

## Deployment

- **Frontend (Netlify):**
  - **Base directory:** `frontend`
  - **Build command:** `npm run build`
  - **Publish directory:** `frontend/build`
  - **Environment variables:** `REACT_APP_API_URL`, `REACT_APP_EMAILJS_SERVICE_ID`, `REACT_APP_EMAILJS_TEMPLATE_ID`, `REACT_APP_EMAILJS_PUBLIC_KEY`
- **Backend (Render / Railway / Fly.io):**
  - **Root directory:** `backend`
  - **Build command:** `pip install -r requirements.txt`
  - **Start command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
  - **Environment variables:** `GOOGLE_API_KEY`, `CORS_ORIGINS`, and optionally `ADMIN_API_KEY`
