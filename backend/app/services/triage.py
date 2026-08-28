"""
Deterministic triage service.

The LLM tells us WHAT happened.
This module decides WHAT THE CITIZEN SHOULD DO.

No AI involvement — all rules are explicit code.
"""
from __future__ import annotations

from app.models import Incident, TriageAction

# ─── Safe official URLs (verified, real) ────────────────────────────────────
# Only include URLs we are confident are official and stable.
# If uncertain, use a simulated button.
BANK_OFFICIAL_CONTACTS: dict[str, str] = {
    "hdfc bank": "https://www.hdfcbank.com/content/bbp/repositories/723fb80a-2dde-42a3-9793-7ae1be57c87f/?folderPath=/Common/Contact%20Us/",
    "sbi": "https://bank.sbi/web/personal-banking/tools-n-resources/contact-us",
    "state bank of india": "https://bank.sbi/web/personal-banking/tools-n-resources/contact-us",
    "icici bank": "https://www.icicibank.com/contact-us",
    "axis bank": "https://www.axisbank.com/contact-us",
    "kotak mahindra bank": "https://www.kotak.com/en/contact-us.html",
    "kotak bank": "https://www.kotak.com/en/contact-us.html",
    "yes bank": "https://www.yesbank.in/contact-us",
    "punjab national bank": "https://www.pnbindia.in/contact-us.html",
    "pnb": "https://www.pnbindia.in/contact-us.html",
    "bank of baroda": "https://www.bankofbaroda.in/contact-us",
    "union bank": "https://www.unionbankofindia.co.in/english/contact-us.aspx",
    "canara bank": "https://canarabank.com/User_page.aspx?menulevel=1&menuid=4&CatID=4",
    "paytm": "https://paytm.com/care/",
    "phonepe": "https://support.phonepe.com/",
    "gpay": "https://support.google.com/googlepay/",
    "google pay": "https://support.google.com/googlepay/",
    "amazon pay": "https://www.amazon.in/gp/help/customer/display.html?nodeId=GX7NJQ4ZB8MHFRNJ",
    "bhim": "https://www.bhimupi.org.in/contact-us",
}

# ─── National cybercrime helpline ───────────────────────────────────────────
HELPLINE_1930_URL = "tel:1930"
CFCFRMS_URL = "https://cybercrime.gov.in"  # official national cybercrime portal


def get_bank_contact_url(bank_name: str | None) -> tuple[str | None, bool]:
    """
    Returns (url, is_simulated).
    is_simulated=True when we don't have a verified URL.
    """
    if not bank_name:
        return None, True
    key = bank_name.lower().strip()
    url = BANK_OFFICIAL_CONTACTS.get(key)
    if url:
        return url, False
    # Partial match
    for k, v in BANK_OFFICIAL_CONTACTS.items():
        if k in key or key in k:
            return v, False
    return None, True  # Not in our verified list → simulated


def build_triage_actions(incident: Incident) -> list[TriageAction]:
    """
    Deterministic rule engine: incident → recommended citizen actions.

    ALL phone numbers and URLs come from this module, not from the LLM.
    """
    actions: list[TriageAction] = []

    # ── Action 1: Call 1930 (always shown for financial fraud) ──────────────
    actions.append(
        TriageAction(
            id="call_1930",
            title="Call 1930",
            description=(
                "India's national financial cyber-fraud helpline. "
                "Calling quickly increases the chance of freezing fraudulent transactions."
            ),
            type="citizen_action",
            url=HELPLINE_1930_URL,
            simulated=False,
        )
    )

    # ── Action 2: Contact bank / payment provider ────────────────────────────
    bank = incident.bank_or_provider
    bank_url, is_sim = get_bank_contact_url(bank)

    bank_title = f"Report to {bank}" if bank else "Report to your bank"
    bank_desc = (
        f"Report the unauthorized transaction to {bank} using their verified official fraud-reporting channel."
        if bank
        else "Report the unauthorized transaction to your bank using their verified official fraud-reporting channel."
    )

    actions.append(
        TriageAction(
            id="contact_bank",
            title=bank_title,
            description=bank_desc,
            type="citizen_action",
            url=bank_url,
            simulated=is_sim,
        )
    )

    # ── Action 3: Preserve evidence ─────────────────────────────────────────
    actions.append(
        TriageAction(
            id="preserve_evidence",
            title="Preserve evidence",
            description=(
                "Secure all evidence before it disappears: "
                "transaction SMS, suspicious link, screenshots, call recordings, UTR/reference number."
            ),
            type="citizen_action",
            url=None,
            simulated=False,
        )
    )

    # ── Action 4: File on cybercrime portal (secondary) ──────────────────────
    actions.append(
        TriageAction(
            id="cybercrime_portal",
            title="File on cybercrime.gov.in",
            description=(
                "India's official National Cyber Crime Reporting Portal. "
                "Golden Hour prepares your structured report for submission here."
            ),
            type="citizen_action",
            url=CFCFRMS_URL,
            simulated=False,
        )
    )

    return actions
