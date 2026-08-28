"""
POST /api/triage

Accepts a citizen's natural-language incident statement.
Returns structured incident data + deterministic triage actions.

The LLM extracts. Application logic decides. Citizen confirms.
"""
from __future__ import annotations

import asyncio
import logging

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.models import IncidentRequest, TriageResponse
from app.services.extraction import extract_incident
from app.services.triage import build_triage_actions

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/triage", response_model=TriageResponse)
async def triage(request: IncidentRequest) -> TriageResponse:
    """
    Extract structured incident data from the citizen's statement using OpenAI.
    Includes an artificial 2-second delay to verify parallel interaction UX.
    """
    await asyncio.sleep(2)
    logger.info("TRIAGE_START statement_length=%d", len(request.statement))
    
    statement = request.statement.strip()
    if not statement:
        raise HTTPException(status_code=422, detail="Statement must not be empty.")

    if not settings.openai_api_key:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured. Cannot process request.")

    try:
        incident = extract_incident(statement)
    except Exception as exc:
        logger.error("EXTRACTION_FAILED error=%s", str(exc)[:200])
        raise HTTPException(
            status_code=500,
            detail="Failed to extract structured incident. Please proceed with generic emergency actions."
        )

    return TriageResponse(
        incident=incident,
        actions=build_triage_actions(incident),
    )
