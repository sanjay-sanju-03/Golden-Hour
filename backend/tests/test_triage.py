"""
Tests for the deterministic triage logic.
No AI / network calls required.
"""
from __future__ import annotations

import pytest

from app.models import Incident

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

from app.services.triage import build_triage_actions, get_bank_contact_url
from app.services.complaint import generate_draft


# ─── Triage action tests ─────────────────────────────────────────────────────

def test_triage_always_includes_1930():
    incident = make_incident(complaint_summary="test")
    actions = build_triage_actions(incident)
    ids = [a.id for a in actions]
    assert "call_1930" in ids


def test_triage_always_includes_bank_action():
    incident = make_incident(complaint_summary="test")
    actions = build_triage_actions(incident)
    ids = [a.id for a in actions]
    assert "contact_bank" in ids


def test_triage_includes_evidence_action():
    incident = make_incident(complaint_summary="test")
    actions = build_triage_actions(incident)
    ids = [a.id for a in actions]
    assert "preserve_evidence" in ids


def test_triage_bank_title_uses_extracted_name():
    incident = make_incident(bank_or_provider="HDFC Bank", complaint_summary="test")
    actions = build_triage_actions(incident)
    bank_action = next(a for a in actions if a.id == "contact_bank")
    assert "HDFC" in bank_action.title


def test_triage_bank_url_is_official_for_hdfc():
    url, simulated = get_bank_contact_url("HDFC Bank")
    assert url is not None
    assert not simulated
    assert "hdfcbank.com" in url


def test_triage_bank_url_simulated_for_unknown():
    url, simulated = get_bank_contact_url("Obscure Rural Cooperative Bank")
    assert simulated is True


def test_triage_bank_url_none_for_missing():
    url, simulated = get_bank_contact_url(None)
    assert url is None
    assert simulated is True


def test_1930_action_url_is_tel():
    incident = make_incident(complaint_summary="test")
    actions = build_triage_actions(incident)
    action_1930 = next(a for a in actions if a.id == "call_1930")
    assert action_1930.url == "tel:1930"
    assert action_1930.simulated is False


# ─── Complaint draft tests ───────────────────────────────────────────────────

def test_draft_includes_amount():
    incident = make_incident(amount=40000, currency="INR", complaint_summary="test")
    result = generate_draft(incident)
    assert "40,000" in result.draft_text


def test_draft_includes_bank():
    incident = make_incident(bank_or_provider="HDFC Bank", complaint_summary="test")
    result = generate_draft(incident)
    assert "HDFC Bank" in result.draft_text


def test_draft_placeholder_when_amount_missing():
    incident = make_incident(complaint_summary="test")
    result = generate_draft(incident)
    assert "amount to be confirmed" in result.draft_text


def test_draft_placeholder_when_bank_missing():
    incident = make_incident(complaint_summary="test")
    result = generate_draft(incident)
    assert "Not provided by citizen" in result.draft_text


def test_draft_includes_transaction_ref():
    incident = make_incident(complaint_summary="test")
    result = generate_draft(incident, transaction_reference="UTR1234567")
    assert "UTR1234567" in result.draft_text


def test_draft_does_not_include_null_fields():
    incident = make_incident(complaint_summary="test")
    result = generate_draft(incident)
    assert "None" not in result.draft_text


def test_draft_based_on_fields_tracks_amount():
    incident = make_incident(amount=5000, currency="INR", complaint_summary="test")
    result = generate_draft(incident)
    assert "amount" in result.based_on_fields


def test_draft_phishing_method():
    incident = make_incident(fraud_method="phishing", complaint_summary="test")
    result = generate_draft(incident)
    assert "phishing" in result.draft_text


def test_draft_upi_method():
    incident = make_incident(fraud_method="upi_fraud", complaint_summary="test")
    result = generate_draft(incident)
    assert "UPI" in result.draft_text
