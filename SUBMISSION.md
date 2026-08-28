# Golden Hour — Submission Package

> **Stop the loss. Then report it.**
> *When fraud happens, the citizen should act — not fill forms. Golden Hour surfaces immediate official actions while preparing the report in parallel.*

---

## 1. 250-Word Submission Summary

**Problem**
A citizen facing financial cyber fraud must act immediately, but official reporting workflows require navigating complex bureaucratic categories and multi-step forms during the critical first moments after fraud.

**Insight**
The first interaction after fraud occurs should be an emergency-response action layer rather than a form.

**Solution**
Golden Hour flips the entry point from *"Select complaint category"* to *"Tell us what happened."* The citizen describes the incident naturally. Golden Hour immediately presents official emergency actions — calling 1930, reaching the verified bank fraud desk, and preserving evidence — while preparing the structured incident report in parallel.

**AI Architecture**
OpenAI Structured Outputs (Responses API) serves strictly as an extraction engine, converting natural language into a typed Pydantic schema with strict field validation. It extracts facts (amount, bank, fraud method, timestamp) and identifies missing details. It never invents data or makes workflow decisions. All emergency routing, phone numbers, and official bank URLs are governed by deterministic application rules.

**Honesty & Safety**
The citizen retains full agency and confirms all structured fields. The application explicitly discloses that external government and bank interactions are simulated (`GH-DEMO-xxxxx`). No sensitive credentials (passwords, PINs, OTPs) are ever requested or stored. The journey concludes by directing the citizen to complete their filing through official channels (1930 and cybercrime.gov.in).

---

## 2. Two-Minute Video Demo Script

| Timestamp | Visual Screen | Voiceover / Narration |
|:---|:---|:---|
| **0:00 – 0:15** | Screen 1 (`IncidentInput`) | *"Imagine ₹40,000 has just disappeared from your bank account. You're panicking. Today's portals ask you to select crime categories and fill lengthy forms. Golden Hour changes that with a single calm prompt: Tell us what happened."* |
| **0:15 – 0:30** | Typing FedEx prompt & clicking `CONTINUE →` | *We type: 'Someone pretending to be FedEx sent me a link. I entered my card details and ₹40,000 was taken from my HDFC account two minutes ago.' We click Continue."* |
| **0:30 – 0:55** | Screen 2 (`ActNow`) | *"Immediately — before AI processing even finishes — the citizen gets emergency actions: 01 Call 1930, 02 Report to HDFC Bank, and 03 Preserve Evidence. Notice the 'Avoid further loss' card reminding victims never to send more money or share OTPs."* |
| **0:55 – 1:15** | Live checklist in `⚡ WHILE YOU ACT` | *"While the citizen acts, Golden Hour prepares the report in parallel. The AI extraction completes: Incident understood, structured report prepared, and missing information identified. The citizen clicks 'I've taken the immediate actions'."* |
| **1:15 – 1:35** | Screen 3 (`ReportReady`) | *"Screen 3 displays what we understood: ₹40,000, HDFC Bank, and Phishing — all AI detected. But our core rule is: We won't guess missing information. The UTR reference is marked 'Required to continue'. The citizen enters the reference number, reviews the clean draft, and clicks Review & Confirm."* |
| **1:35 – 1:48** | Screen 4 (`Submission`) | *"Screen 4 generates a reference identifier with explicit prototype disclaimers. It lays out the official next steps: call 1930, reach the bank, and complete official filing on cybercrime.gov.in."* |
| **1:48 – 2:00** | Screen 5 (`Timeline`) & Architecture | *"Finally, the dual-actor Timeline proves what happened: separating citizen actions from app operations, ending with next-step official filing. We didn't build a chatbot; we built a deterministic emergency workflow powered by OpenAI extraction. The citizen acts. Golden Hour prepares the bureaucracy in parallel."* |

---

## 3. Judge Test Scenarios

Judges can verify the application locally or live using these three test scenarios:

### Scenario A: High-Confidence Phishing (FedEx ₹40,000)
- **Input:** `Someone pretending to be FedEx sent me a link. I entered my card details and ₹40,000 was taken from my HDFC account two minutes ago.`
- **Verified Output:** Method: `Phishing` · Amount: `₹40,000` · Bank: `HDFC Bank` · Missing: `Transaction / UTR Reference`.

### Scenario B: UPI Collect Request (₹8,500)
- **Input:** `I received a UPI collect request from someone claiming to be a customer service rep. I approved it thinking it was a refund, but ₹8,500 was deducted from my account immediately.`
- **Verified Output:** Method: `UPI fraud` · Amount: `₹8,500` · Bank: `Not provided (+ Add available)` · Missing: `Bank & UTR Reference`.

### Scenario C: Conservative Safety Check (Ambiguous Statement)
- **Input:** `I think someone may have scammed me.`
- **Verified Output:** Method: `None` · Amount: `None` · Bank: `None` · Zero hallucinations · System prompts citizen to provide missing facts manually.

---

## 4. Local Execution & Verification

### Backend
```bash
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
# Run backend tests
python -m pytest
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Production build
npm run build
```

---

## 5. Final Architecture & Guardrails Declaration

1. **Deterministic Triage:** Phone numbers, bank URLs, and emergency guidelines are never generated by LLMs; they are verified static configurations.
2. **OpenAI Structured Outputs:** The OpenAI Responses API operates with strict JSON schemas (`client.responses.parse`) using Pydantic models.
3. **Privacy First:** No personal passwords, OTPs, card CVVs, Aadhaar, or PAN numbers are ever requested or stored.
4. **Honesty by Design:** Every external interaction is clearly flagged as a simulation (`GH-DEMO-xxxxx`), maintaining total transparency.
