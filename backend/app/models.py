"""
Pydantic data models for Golden Hour backend.

Separation of concerns:
- IncidentRequest  : what the citizen sends in
- Incident         : structured extraction result
- TriageAction     : a deterministic recommended action
- TriageResponse   : full /api/triage response
- DraftResponse    : complaint draft text
- SubmitResponse   : simulated submission confirmation
- TimelineEvent    : a single event in the incident timeline
- TimelineResponse : full /api/demo/{ref} response
"""
from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, Field, field_validator, ConfigDict


# ─── Inbound ────────────────────────────────────────────────────────────────

class IncidentRequest(BaseModel):
    statement: str = Field(..., min_length=1)

    @field_validator("statement")
    @classmethod
    def statement_not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Statement must not be blank.")
        return v.strip()


class DraftRequest(BaseModel):
    incident: "Incident"
    transaction_reference: Optional[str] = None


class SubmitRequest(BaseModel):
    incident: "Incident"
    transaction_reference: Optional[str] = None
    draft_text: Optional[str] = None
    citizen_actions_taken: list[str] = []


# ─── Core Extraction Model ───────────────────────────────────────────────────

class ConfidenceScores(BaseModel):
    incident_type: float
    fraud_method: float
    amount: float
    bank_or_provider: float

class Incident(BaseModel):
    """
    Structured extraction of a citizen's fraud incident.
    All fields are Optional — the AI must never fabricate.
    """
    incident_type: Optional[str]
    fraud_method: Optional[str]
    amount: Optional[float]
    currency: str
    bank_or_provider: Optional[str]
    incident_time_text: Optional[str]
    time_elapsed_minutes: Optional[int]

    transaction_reference: Optional[str]
    phone_or_sender: Optional[str]
    suspicious_url: Optional[str]

    evidence: list[str]
    missing_information: list[str]

    complaint_summary: str
    confidence: ConfidenceScores


# ─── Triage ─────────────────────────────────────────────────────────────────

class TriageAction(BaseModel):
    id: str
    title: str
    description: str
    type: str                         # "citizen_action"
    url: Optional[str] = None         # safe official URL if known
    simulated: bool = False


class TriageResponse(BaseModel):
    version: str = "1"
    incident: Incident
    actions: list[TriageAction]


# ─── Report ─────────────────────────────────────────────────────────────────

class DraftResponse(BaseModel):
    draft_text: str
    based_on_fields: list[str] = []


class SubmitResponse(BaseModel):
    success: bool = True
    reference_id: str
    status: str = "submitted"
    simulated: bool = True
    disclaimer: str = (
        "This is a prototype simulation. "
        "No report has been sent to any government system, bank, police department, "
        "1930 helpline, or CFCFRMS."
    )


# ─── Timeline ───────────────────────────────────────────────────────────────

class TimelineEvent(BaseModel):
    timestamp: str
    actor: str          # "YOU" | "GOLDEN HOUR"
    event: str
    note: Optional[str] = None


class TimelineResponse(BaseModel):
    reference_id: str
    incident_summary: str
    timeline: list[TimelineEvent]
    incident_reconstruction: list[str]
    simulated: bool = True
