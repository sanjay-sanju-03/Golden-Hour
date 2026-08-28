"""
Tests for input validation and model safety constraints.
"""
from __future__ import annotations

import pytest

from pydantic import ValidationError

from app.models import Incident

from app.models import IncidentRequest
from app.services.timeline import generate_reference_id, build_timeline
from app.models import SubmitRequest

def make_incident(**kwargs):
    from app.models import Incident, ConfidenceScores
    default_conf = ConfidenceScores(incident_type=1.0, fraud_method=1.0, amount=1.0, bank_or_provider=1.0)
    return Incident(
        incident_type=kwargs.get('incident_type'),
        fraud_method=kwargs.get('fraud_method'),
        amount=kwargs.get('amount'),
        currency=kwargs.get('currency', 'INR'),
        bank_or_provider=kwargs.get('bank_or_provider'),
        incident_time_text=kwargs.get('incident_time_text'),
        time_elapsed_minutes=kwargs.get('time_elapsed_minutes'),
        transaction_reference=kwargs.get('transaction_reference'),
        phone_or_sender=kwargs.get('phone_or_sender'),
        suspicious_url=kwargs.get('suspicious_url'),
        evidence=kwargs.get('evidence', []),
        missing_information=kwargs.get('missing_information', []),
        complaint_summary=kwargs.get('complaint_summary', ''),
        confidence=kwargs.get('confidence', default_conf)
    )


# ─── IncidentRequest validation ──────────────────────────────────────────────

def test_empty_statement_rejected():
    with pytest.raises(ValidationError):
        IncidentRequest(statement="")


def test_blank_statement_rejected():
    with pytest.raises(ValidationError):
        IncidentRequest(statement="   ")


def test_valid_statement_accepted():
    req = IncidentRequest(statement="Someone called me.")
    assert req.statement == "Someone called me."


def test_statement_is_stripped():
    req = IncidentRequest(statement="  Hello world  ")
    assert req.statement == "Hello world"


# ─── Incident model safety ───────────────────────────────────────────────────

def test_incident_all_nullable():
    """All extraction fields must be optional — never forced."""
    incident = make_incident(complaint_summary="test")
    assert incident.amount is None
    assert incident.bank_or_provider is None
    assert incident.fraud_method is None
    assert incident.transaction_reference is None
    assert incident.phone_or_sender is None
    assert incident.suspicious_url is None
    assert incident.time_elapsed_minutes is None
    assert incident.evidence == []
    assert incident.missing_information == []


def test_incident_default_currency():
    incident = make_incident(complaint_summary="test")
    assert incident.currency == "INR"


def test_incident_does_not_fabricate_from_empty():
    """
    An Incident built without data must NOT contain amount=40000
    (the demo value). This guards against test contamination.
    """
    incident = make_incident(complaint_summary="I think someone may have scammed me.")
    assert incident.amount is None
    assert incident.bank_or_provider is None


def test_incident_confidence_is_object():
    from app.models import ConfidenceScores
    incident = make_incident(
        complaint_summary="test",
        confidence=ConfidenceScores(incident_type=1.0, fraud_method=1.0, amount=0.99, bank_or_provider=1.0)
    )
    assert incident.confidence.amount == 0.99


# ─── Reference ID format ─────────────────────────────────────────────────────

def test_reference_id_format():
    ref = generate_reference_id()
    assert ref.startswith("GH-DEMO-")
    assert len(ref) == len("GH-DEMO-") + 5


def test_reference_ids_are_unique():
    refs = {generate_reference_id() for _ in range(100)}
    # With 5 digits there's a tiny collision chance; expect >90% unique
    assert len(refs) > 90


# ─── Timeline builder ────────────────────────────────────────────────────────

def test_timeline_contains_citizen_and_golden_hour():
    incident = make_incident(complaint_summary="test", fraud_method="phishing", suspicious_url="http://fake.com")
    request = SubmitRequest(
        incident=incident,
        citizen_actions_taken=["call_1930"],
    )
    timeline = build_timeline(request, "GH-DEMO-99999")
    actors = {e.actor for e in timeline.timeline}
    assert "YOU" in actors
    assert "GOLDEN HOUR" in actors


def test_timeline_simulated_flag():
    incident = make_incident(complaint_summary="test")
    request = SubmitRequest(incident=incident)
    timeline = build_timeline(request, "GH-DEMO-00000")
    assert timeline.simulated is True


def test_timeline_reconstruction_not_empty():
    incident = make_incident(complaint_summary="test")
    request = SubmitRequest(incident=incident)
    timeline = build_timeline(request, "GH-DEMO-11111")
    assert len(timeline.incident_reconstruction) > 0


def test_timeline_note_never_claims_bank_contacted():
    incident = make_incident(complaint_summary="test")
    request = SubmitRequest(
        incident=incident,
        citizen_actions_taken=["contact_bank"],
    )
    timeline = build_timeline(request, "GH-DEMO-22222")
    for event in timeline.timeline:
        note = (event.note or "").lower()
        # Must never claim Golden Hour contacted the bank
        assert "golden hour" not in note or "did not contact" in note or "did not" in note or "golden hour" not in note.split("contact")[0] if "contact" in note else True
