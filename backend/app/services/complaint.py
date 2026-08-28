"""
Complaint draft generator.

Builds a structured, factual, editable complaint draft from incident data.
No LLM involved — deterministic template logic.
"""
from __future__ import annotations

from app.models import Incident, DraftResponse


def _fmt_amount(amount: float | None, currency: str) -> str:
    if amount is None:
        return "an amount to be confirmed"
    sym = "₹" if currency == "INR" else currency
    return f"{sym}{amount:,.0f}"


def _fmt_bank(bank: str | None) -> str:
    return bank if bank else "Not provided by citizen"


def _fmt_method(method: str | None) -> str:
    method_map = {
        "phishing": "phishing",
        "vishing": "vishing",
        "impersonation": "impersonation",
        "upi_fraud": "UPI fraud",
        "card_fraud": "card fraud",
        "sim_swap": "SIM swap",
        "malware": "malware",
        "investment_fraud": "investment fraud",
        "lottery_fraud": "lottery / prize fraud",
        "job_fraud": "job fraud",
        "kyc_fraud": "KYC impersonation",
        "other": "fraud",
    }
    return method_map.get(method or "", "fraud") if method else "fraud"


def generate_draft(incident: Incident, transaction_reference: str | None = None) -> DraftResponse:
    """
    Generate a structured, section-by-section complaint draft.
    Only uses information actually present in the incident.
    """
    amount_str = _fmt_amount(incident.amount, incident.currency)
    method_str = _fmt_method(incident.fraud_method)

    # Build the structured text
    lines = []

    # INCIDENT SUMMARY
    lines.append("### INCIDENT")
    lines.append(f"Financial cyber fraud ({method_str})\n")

    # WHAT HAPPENED
    lines.append("### WHAT HAPPENED")
    if incident.bank_or_provider:
        what_happened = f"I am reporting a suspected financial cyber fraud involving {amount_str} debited from my {incident.bank_or_provider} account."
    else:
        what_happened = f"I am reporting a suspected financial cyber fraud involving {amount_str}. The transaction occurred through an electronic payment channel."
    
    if incident.incident_time_text:
        what_happened += f" The incident occurred {incident.incident_time_text}."
    lines.append(what_happened + "\n")

    # TRANSACTION
    lines.append("### TRANSACTION")
    lines.append(f"Amount: {amount_str}")
    ref = transaction_reference or incident.transaction_reference
    if ref:
        lines.append(f"Reference / UTR: {ref}")
    else:
        lines.append("Reference / UTR: Pending citizen confirmation")
    lines.append("")

    # BANK / PROVIDER
    lines.append("### BANK / PROVIDER")
    lines.append(f"Institution: {incident.bank_or_provider if incident.bank_or_provider else 'Not provided by citizen'}\n")

    # EVIDENCE
    lines.append("### EVIDENCE")
    evidence_items = []
    if incident.phone_or_sender:
        evidence_items.append(f"Fraudulent contact: {incident.phone_or_sender}")
    if incident.suspicious_url:
        evidence_items.append(f"Suspicious link / URL: {incident.suspicious_url}")
    if incident.evidence:
        for ev in incident.evidence:
            ev_clean = ev.strip()
            # Avoid repeating url/sender terms
            if ev_clean and ev_clean.lower() not in (incident.suspicious_url or "").lower():
                evidence_items.append(ev_clean)

    if evidence_items:
        for item in evidence_items:
            lines.append(f"- {item}")
    else:
        lines.append("No evidence records attached yet.")
    lines.append("")

    # USER STATEMENT
    lines.append("### YOUR STATEMENT")
    lines.append("I confirm that the details provided above represent an accurate statement of the incident to the best of my knowledge.")

    draft_text = "\n".join(lines)

    used_fields = []
    if incident.amount is not None:
        used_fields.append("amount")
    if incident.bank_or_provider:
        used_fields.append("bank_or_provider")
    if incident.fraud_method:
        used_fields.append("fraud_method")
    if incident.incident_time_text:
        used_fields.append("incident_time_text")
    if ref:
        used_fields.append("transaction_reference")
    if incident.evidence:
        used_fields.append("evidence")

    return DraftResponse(draft_text=draft_text, based_on_fields=used_fields)
