"""
Golden Hour — FastAPI application entry point.
"""
from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import triage as triage_router
from app.routes import report as report_router

# ─── Logging ─────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger(__name__)

# ─── App ─────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Golden Hour API",
    description=(
        "Independent prototype for India's financial cyber-fraud reporting journey. "
        "NOT an official government service."
    ),
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
# Development + Production: configured origins & Vercel preview domains
allowed_origins = settings.origins_list

# Always include standard development origins
dev_origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:4173",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]
all_origins = list(set(allowed_origins + dev_origins))

if "*" in all_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )
else:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=all_origins,
        allow_origin_regex=r"https://.*\.vercel\.app",
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept", "Authorization"],
    )

# ─── Routes ──────────────────────────────────────────────────────────────────
app.include_router(triage_router.router, prefix="/api", tags=["triage"])
app.include_router(report_router.router, prefix="/api/report", tags=["report"])


@app.get("/", tags=["health"])
async def root():
    return {
        "service": "Golden Hour API",
        "status": "running",
        "disclaimer": (
            "This is an independent prototype. "
            "Not connected to any government system, bank, police, 1930, or CFCFRMS."
        ),
    }


@app.get("/health", tags=["health"])
async def health():
    return {"status": "ok"}
