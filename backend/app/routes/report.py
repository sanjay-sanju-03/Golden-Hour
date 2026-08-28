"""
Report routes:
  POST /api/report/draft    — generate complaint draft text
  POST /api/report/submit   — ALWAYS SIMULATED prototype submission
  GET  /api/report/timeline/{ref} — timeline for submitted reference
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, HTTPException

from app.models import (
    DraftRequest,
    DraftResponse,
    SubmitRequest,
    SubmitResponse,
    TimelineResponse,
)
from app.services.complaint import generate_draft
from app.services.timeline import build_timeline, generate_reference_id

logger = logging.getLogger(__name__)
router = APIRouter()

# In-memory store for demo timelines (prototype only — no persistence needed)
_timeline_store: dict[str, TimelineResponse] = {}

IST = timezone(timedelta(hours=5, minutes=30))


@router.post("/draft", response_model=DraftResponse)
async def draft(request: DraftRequest) -> DraftResponse:
    """
    Generate a factual, editable complaint draft from structured incident data.
    Deterministic — no LLM call.
    """
    return generate_draft(
        incident=request.incident,
        transaction_reference=request.transaction_reference,
    )


@router.post("/submit", response_model=SubmitResponse)
async def submit(request: SubmitRequest) -> SubmitResponse:
    """
    ALWAYS SIMULATED.

    Creates a reference ID, stores a demo timeline in memory,
    and returns a clearly labelled simulated response.

    Never contacts any real government system, bank, police, or 1930.
    """
    reference_id = generate_reference_id()

    logger.info(
        "SIMULATED_SUBMISSION reference_id=%s incident_type=%s",
        reference_id,
        request.incident.incident_type,
    )

    # Build and cache timeline
    timeline = build_timeline(request, reference_id)
    _timeline_store[reference_id] = timeline

    return SubmitResponse(
        success=True,
        reference_id=reference_id,
        status="submitted",
        simulated=True,
    )


@router.get("/timeline/{reference_id}", response_model=TimelineResponse)
async def get_timeline(reference_id: str) -> TimelineResponse:
    """
    Return the incident timeline for a simulated submission.
    """
    if reference_id not in _timeline_store:
        raise HTTPException(status_code=404, detail="Timeline not found")

    return _timeline_store[reference_id]
