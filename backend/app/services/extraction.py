"""
OpenAI extraction service.

Converts an unstructured citizen statement → structured Incident model.

Uses the OpenAI Responses API with Structured Outputs so the model
response is validated directly against the Pydantic schema.

The LLM extracts. Application logic decides. Citizen confirms.
"""
from __future__ import annotations

import logging
import re
import time
from pathlib import Path
from typing import Optional

from openai import OpenAI

from app.config import settings
from app.models import Incident

logger = logging.getLogger(__name__)

_PROMPT_PATH = Path(__file__).parent.parent / "prompts" / "incident_extraction.txt"
_SYSTEM_PROMPT: Optional[str] = None


def _load_system_prompt() -> str:
    global _SYSTEM_PROMPT
    if _SYSTEM_PROMPT is None:
        _SYSTEM_PROMPT = _PROMPT_PATH.read_text(encoding="utf-8")
    return _SYSTEM_PROMPT


def _get_client() -> OpenAI:
    return OpenAI(api_key=settings.openai_api_key)


def extract_incident(statement: str) -> Incident:
    """
    Call OpenAI to extract structured incident data.

    Uses Structured Outputs — response is validated directly against 
    the Incident Pydantic schema. There is no automatic fallback to 
    unstructured parsing in production; if extraction fails, we let 
    it raise so the client can handle it gracefully.

    Returns an Incident model. Any field not present in the statement is None.
    Raises on API failure so the caller can surface a clear error.
    """
    system_prompt = _load_system_prompt()
    client = _get_client()

    logger.info(
        "TRIAGE_REQUEST statement_length=%d",
        len(statement),
    )

    start = time.monotonic()

    # Responses API + Structured Outputs
    response = client.responses.parse(
        model=settings.openai_model,
        input=f"Citizen statement:\n\n{statement}",
        instructions=system_prompt,
        text_format=Incident,
        temperature=0.0,  # deterministic extraction
    )

    elapsed = time.monotonic() - start
    logger.info("TRIAGE_COMPLETE elapsed_s=%.2f", elapsed)

    incident = response.output_parsed
    
    if incident is None:
        raise ValueError("Failed to extract structured incident.")

    # Privacy-conscious log — never log the full statement or sensitive fields
    logger.info(
        "EXTRACTION_RESULT incident_type=%s fraud_method=%s amount_present=%s "
        "bank_present=%s transaction_reference_present=%s",
        incident.incident_type,
        incident.fraud_method,
        incident.amount is not None,
        incident.bank_or_provider is not None,
        incident.transaction_reference is not None,
    )

    return incident


