"""
Timeline builder.

Constructs a citizen-vs-Golden-Hour incident timeline.
Purely deterministic — no AI involved.
"""
from __future__ import annotations

import random
import string
from datetime import datetime, timezone, timedelta

from app.models import (
    Incident,
    SubmitRequest,
    TimelineEvent,
    TimelineResponse,
)

# IST offset
IST = timezone(timedelta(hours=5, minutes=30))


def _now_ist() -> datetime:
    return datetime.now(IST)


def _ts(dt: datetime) -> str:
    return dt.strftime("%I:%M %p")


def generate_reference_id() -> str:
    suffix = "".join(random.choices(string.digits, k=5))
    return f"GH-DEMO-{suffix}"


def build_timeline(
    request: SubmitRequest,
    reference_id: str,
    base_time: datetime | None = None,
) -> TimelineResponse:
    """
    Build a timeline of citizen vs Golden Hour events.

    Timeline minutes are relative to `base_time` (defaults to now).
    Citizen actions are based on what actions the request says they took.
    """
    incident = request.incident
    if base_time is None:
        base_time = _now_ist()

    # Reconstruct incident chain
    reconstruction: list[str] = []
    
    first_step = ""
    if incident.incident_time_text:
        first_step += f"{incident.incident_time_text}: "
        
    if incident.fraud_method in ("phishing", "kyc_fraud", "impersonation"):
        first_step += "Suspicious message / call received"
    elif incident.suspicious_url:
        first_step += "Fraudulent link opened"
    else:
        first_step += "Incident began"
        
    reconstruction.append(first_step)

    if incident.fraud_method in ("phishing", "kyc_fraud", "impersonation") and incident.suspicious_url:
        reconstruction.append("Fraudulent link opened")
        
    reconstruction.append("Personal / payment details entered")
    if incident.amount:
        amt = f"₹{incident.amount:,.0f}"
        reconstruction.append(f"{amt} debited from account")
    else:
        reconstruction.append("Financial transaction reported")

    events: list[TimelineEvent] = []
    t = base_time

    # ── YOU: Describe incident ───────────────────────────────────────────────
    events.append(TimelineEvent(
        timestamp=_ts(t),
        actor="YOU",
        event="Incident described",
        note="You told Golden Hour what happened.",
    ))

    # ── GOLDEN HOUR: Understand & Structure ──────────────────────────────────
    t += timedelta(minutes=1)
    events.append(TimelineEvent(
        timestamp=_ts(t),
        actor="GOLDEN HOUR",
        event="Structured incident facts",
        note="AI extracted incident details from natural language statement.",
    ))

    t += timedelta(minutes=1)
    events.append(TimelineEvent(
        timestamp=_ts(t),
        actor="GOLDEN HOUR",
        event="Identified missing information",
        note="Flagged required transaction reference for citizen confirmation.",
    ))

    # ── YOU: Citizen actions ─────────────────────────────────────────────────
    taken = request.citizen_actions_taken
    if "call_1930" in taken:
        t += timedelta(minutes=1)
        events.append(TimelineEvent(
            timestamp=_ts(t),
            actor="YOU",
            event="Opened 1930 call action",
            note="Citizen action recorded. Golden Hour did not place the call.",
        ))

    if "contact_bank" in taken:
        t += timedelta(minutes=1)
        bank_name = incident.bank_or_provider or "Bank"
        events.append(TimelineEvent(
            timestamp=_ts(t),
            actor="YOU",
            event=f"Opened {bank_name} contact channel",
            note="Citizen action recorded. Golden Hour did not contact the bank.",
        ))

    if "preserve_evidence" in taken:
        t += timedelta(minutes=1)
        events.append(TimelineEvent(
            timestamp=_ts(t),
            actor="YOU",
            event="Preserved digital evidence",
            note="Reviewed evidence checklist.",
        ))

    # ── GOLDEN HOUR: Report prepared ─────────────────────────────────────────
    t += timedelta(minutes=1)
    events.append(TimelineEvent(
        timestamp=_ts(t),
        actor="GOLDEN HOUR",
        event="Prepared structured report draft",
        note="Generated factual, formatted draft ready for review.",
    ))

    # ── YOU: Transaction reference ───────────────────────────────────────────
    ref = request.transaction_reference or incident.transaction_reference
    if ref:
        t += timedelta(minutes=1)
        events.append(TimelineEvent(
            timestamp=_ts(t),
            actor="YOU",
            event=f"Added transaction reference ({ref})",
        ))

    # ── YOU: Confirm ─────────────────────────────────────────────────────────
    t += timedelta(minutes=1)
    events.append(TimelineEvent(
        timestamp=_ts(t),
        actor="YOU",
        event="Confirmed report",
    ))

    # ── GOLDEN HOUR: Simulation ───────────────────────────────────────────────
    t += timedelta(minutes=1)
    events.append(TimelineEvent(
        timestamp=_ts(t),
        actor="GOLDEN HOUR",
        event="Created prototype submission",
        note=f"Reference: {reference_id}. Simulation only — no external systems contacted.",
    ))

    return TimelineResponse(
        reference_id=reference_id,
        incident_summary=incident.complaint_summary or "Financial cyber fraud incident.",
        timeline=events,
        incident_reconstruction=reconstruction,
        simulated=True,
    )
