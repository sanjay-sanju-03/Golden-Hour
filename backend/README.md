# Golden Hour — Backend

Python 3.10+ · FastAPI · Uvicorn · Pydantic v2 · OpenAI SDK

## Setup

```bash
# 1. Copy env file
cp .env.example .env

# 2. Add your OpenAI API key to .env
# OPENAI_API_KEY=sk-...
# Set DEMO_MODE=true to run without a key (uses synthetic data)

# 3. Install dependencies
pip install -r requirements.txt

# 4. Start server
uvicorn app.main:app --reload --port 8000
```

API available at: http://localhost:8000
Interactive docs: http://localhost:8000/docs

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Health check + disclaimer |
| GET | `/health` | Status ping |
| POST | `/api/triage` | Citizen statement → structured incident + actions |
| POST | `/api/report/draft` | Incident → complaint draft text |
| POST | `/api/report/submit` | **ALWAYS SIMULATED** — prototype submission |
| GET | `/api/report/timeline/{reference_id}` | Retrieve simulated timeline |

## Running Tests

```bash
python -m pytest tests/ -v
# 31 passed — no API key or network required
```

## Architecture Principle

```
LLM extracts → Application logic decides → Citizen confirms
```

The OpenAI model is a narrow extraction engine only.
All triage decisions, bank URLs, and phone numbers come from deterministic application code.
The model never fabricates values, contacts external systems, or claims external actions were taken.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | (required unless DEMO_MODE) |
| `OPENAI_MODEL` | Model to use | `gpt-4o-mini` |
| `DEMO_MODE` | Skip OpenAI, use synthetic data | `false` |
| `ALLOWED_ORIGINS` | CORS origins | localhost variants |
| `LOG_LEVEL` | Logging level | `INFO` |

## Security Notes

- API key never leaves the backend process
- Full citizen statements are never logged in production mode
- No real Aadhaar, PAN, card, OTP, or bank credentials are accepted
- In-memory only — nothing is persisted to disk
