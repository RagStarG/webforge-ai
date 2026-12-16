# WebForge AI — Setup & Installation Guide

## Prerequisites

- **Node.js**: v20+ (LTS recommended) and `npm`
- **Python**: 3.11+ (`uv` or `pip`)
- **PostgreSQL**: 15+ (local installation, Docker container, or managed PostgreSQL such as Supabase Postgres / Neon)
- **Supabase Project**: Required for user authentication and JWT verification

---

## 1. Environment Variables

Never commit `.env` or `.env.local` files or hardcode API keys.

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL SQLAlchemy connection URL | `postgresql+psycopg://postgres:postgres@localhost:5432/webforge` |
| `CORS_ORIGINS` | Yes | Allowed frontend origins | `http://localhost:3000` |
| `SUPABASE_URL` | Yes (for auth) | Your Supabase project URL | `https://xyz.supabase.co` |
| `SUPABASE_JWT_SECRET` | Recommended | Supabase JWT secret (Project Settings -> API -> JWT Secret) | `your-jwt-secret` |
| `SUPABASE_JWT_AUDIENCE` | No | JWT audience claim (default `authenticated`) | `authenticated` |
| `DEFAULT_AI_PROVIDER` | No | Default AI provider (`anthropic`, `gemini`, `openai`) | `anthropic` |
| `ANTHROPIC_API_KEY` | Optional* | Anthropic Claude API key | `sk-ant-...` |
| `ANTHROPIC_MODEL` | No | Default Claude model | `claude-sonnet-4-20250514` |
| `GEMINI_API_KEY` | Optional* | Google Gemini API key | `AIza...` |
| `GEMINI_MODEL` | No | Default Gemini model | `gemini-2.5-flash` |
| `OPENAI_API_KEY` | Optional* | OpenAI API key | `sk-...` |
| `OPENAI_MODEL` | No | Default OpenAI model | `gpt-4.1` |

\* Configure at least one AI provider key to use `/api/v1/ai/generate`.

### Frontend (`frontend/.env.local`)

Copy `frontend/.env.example` to `frontend/.env.local`:

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Yes | FastAPI base URL | `http://localhost:8000` |
| `NEXT_PUBLIC_APP_URL` | No | Frontend public URL | `http://localhost:3000` |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes (for auth) | Supabase project URL | `https://xyz.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes (for auth) | Supabase anonymous public key | `eyJ...` |

---

## 2. Database Setup (PostgreSQL)

1. Ensure PostgreSQL is running and create the database:
   ```sql
   CREATE DATABASE webforge;
   ```
2. Set `DATABASE_URL` in `backend/.env`.
3. On FastAPI startup, `init_db()` automatically creates the initial tables (`projects`, `project_files`, `generation_runs`) if PostgreSQL is reachable.
4. Verify connectivity at `GET http://localhost:8000/api/v1/health` or on the frontend Overview page.

---

## 3. Installation Commands

### Backend (using `uv` or `pip`)

```powershell
cd d:\WebForge_Antigravity\backend
uv venv .venv
.\.venv\Scripts\Activate.ps1
uv pip install -r requirements.txt
```

Or using standard Python `venv` + `pip`:

```powershell
cd d:\WebForge_Antigravity\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Frontend

```powershell
cd d:\WebForge_Antigravity\frontend
npm install
```

---

## 4. Development Startup Commands

Run each service in a separate terminal:

### Terminal 1 — FastAPI Backend (`http://localhost:8000`)

```powershell
cd d:\WebForge_Antigravity\backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 0.0.0.0 --port 8000
```

### Terminal 2 — Next.js Frontend (`http://localhost:3000`)

```powershell
cd d:\WebForge_Antigravity\frontend
npm run dev
```

---

## 5. Verification & Quality Checks

- **Backend tests**:
  ```powershell
  cd d:\WebForge_Antigravity\backend
  .\.venv\Scripts\pytest.exe
  ```
- **Frontend typecheck & lint & production build**:
  ```powershell
  cd d:\WebForge_Antigravity\frontend
  npm run typecheck
  npm run lint
  npm run build
  ```

> **Windows Note (`exFAT` volumes):** If your repository is on an `exFAT` drive, `npm run dev` (Turbopack) works normally, while `npm run build` (`next build`) may hit a Node.js `EISDIR: illegal operation on a directory, readlink` error during `@vercel/nft` file tracing. Running production builds on an NTFS volume (or Linux/macOS/Docker) avoids this OS filesystem limitation.
