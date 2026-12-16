# WebForge AI

Production-oriented AI website and application builder foundation.

## Architecture Overview

WebForge AI separates concerns cleanly into four layers:

- **Frontend (`frontend/`)**: Next.js (App Router), strict TypeScript, Tailwind CSS, Framer Motion, Lucide React, typed API client, and Supabase SSR/browser auth clients.
- **Backend (`backend/`)**: Python FastAPI, Pydantic v2 settings/schemas, structured error responses, and Supabase JWT verification.
- **Database (`backend/app/db/`)**: SQLAlchemy 2.0 ORM with PostgreSQL (`psycopg` v3), connection pooling, health checks, and `Project`, `ProjectFile`, and `GenerationRun` models.
- **AI Integration Layer (`backend/app/services/ai/`)**: Provider-independent `AIProvider` interface and registry supporting **Anthropic Claude**, **Google Gemini**, and **OpenAI** via environment variables.

## Project Structure

```text
WebForge_Antigravity/
├── .env.example
├── .gitignore
├── README.md
├── docs/
│   └── SETUP.md
├── backend/
│   ├── .env.example
│   ├── pyproject.toml
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/v1/
│   │   ├── core/
│   │   ├── db/
│   │   ├── schemas/
│   │   └── services/ai/
│   └── tests/
└── frontend/
    ├── .env.example
    ├── eslint.config.mjs
    ├── next.config.ts
    ├── package.json
    ├── postcss.config.mjs
    ├── tsconfig.json
    └── src/
        ├── app/
        ├── components/
        ├── lib/
        └── types/
```

## Quick Start

See [docs/SETUP.md](docs/SETUP.md) for full installation, environment variable, database, Supabase, and startup instructions.

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser and `http://localhost:8000/docs` for the FastAPI OpenAPI docs.
