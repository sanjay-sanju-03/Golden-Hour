# Golden Hour

> **Stop the loss. Then report it.**
> *When fraud happens, the citizen should act — not fill forms. Golden Hour surfaces immediate official actions while preparing the report in parallel.*

---

## What is Golden Hour?

Golden Hour is an independent prototype that rethinks India's financial cyber-fraud reporting journey.

When ₹40,000 disappears from your account, the current official experience asks you to navigate multi-step category forms and find helpline numbers while in a state of panic. Golden Hour flips that completely. It starts with **"Tell us what happened"** and immediately surfaces the official emergency actions a citizen should take — while preparing the structured report in parallel.

**The citizen acts. Golden Hour prepares the bureaucracy in parallel.**

---

## Problem

The reporting journey can require navigating categories, gathering transaction details, and completing multiple information fields. In an emergency, citizens need immediate actions before paperwork.

---

## Solution

Golden Hour replaces:
> *"Select complaint category and fill details."*

with:
> *"Tell us what happened."*

1. **Natural Language Input:** The citizen describes the incident naturally in their own words.
2. **Immediate Emergency Triage:** The app instantly surfaces 3 immediate actions (Call 1930, Report to Bank, Preserve Evidence) before AI extraction even completes.
3. **Parallel AI Extraction:** In the background, OpenAI Structured Outputs (Responses API) extracts facts (`amount`, `bank_or_provider`, `fraud_method`, `incident_time_text`) into a strict Pydantic model.
4. **Transparent Review & Missing Info Guard:** The citizen reviews what AI understood, confirms required missing fields (e.g. UTR / Transaction reference), and reviews the draft. *"We won't guess. You stay in control."*
5. **Simulated Submission & Actionable Next Steps:** Generates a prototype reference ID (`GH-DEMO-xxxxx`) and provides 4-step official next-step guidance.
6. **Dual-Actor Timeline:** Shows an honest chronological reconstruction differentiating what the citizen did from what Golden Hour prepared.

---

## Architecture & Data Flow

```text
Citizen describes incident in natural language
         ↓
React 18 Frontend (browser)
         ├── Immediate navigation to Screen 2 (🚨 ACT NOW)
         ↓ HTTP/JSON (POST /api/triage)
FastAPI Backend (Python)
         ├── OpenAI Responses API + Structured Outputs → Structured extraction (Incident model)
         └── Deterministic rules engine (triage.py) → Verified bank URLs & helpline data
         ↓
Enriched Incident Facts + Actions returned
         ↓
Screen 2 (ACT NOW): "While you act, we're preparing your report in parallel"
         ↓ "I've taken the immediate actions →"
Screen 3 (Report Ready):
         ├── WE UNDERSTOOD (AI detected facts)
         ├── WE STILL NEED (Required: UTR / Reference confirmation)
         ├── REPORT DRAFT (Structured output + Evidence modal)
         └── YOUR STATEMENT (Editable citizen narrative)
         ↓ "Review & Confirm →"
Screen 4 (Submission):
         ├── Reference: GH-DEMO-xxxxx
         ├── "● Ready to complete through official channels"
         ├── ⚠️ Mandatory Prototype Simulation Notice
         └── 4-step official next-step guidance
         ↓ "View Incident Timeline →"
Screen 5 (Timeline):
         ├── Dual-Actor Timeline (YOU vs GOLDEN HOUR)
         ├── Incident reconstruction flowchart
         └── NEXT STEP: Complete official filing via 1930 & cybercrime.gov.in
```

**Core Architectural Rule:** LLM extracts facts. Deterministic code decides actions. Citizen confirms consequential fields.

---

## Tech Stack

| Layer | Technology | Purpose |
|:---|:---|:---|
| **Frontend** | React 18 + Vite, Vanilla CSS | Fast, accessible, responsive 5-screen citizen journey |
| **Backend** | Python 3.10+, FastAPI, Uvicorn | Asynchronous REST API, deterministic triage, report generation |
| **Data Validation** | Pydantic v2 | Strict JSON schema compliance and type validation |
| **AI Extraction** | OpenAI Responses API (`client.responses.parse`) | Structured incident extraction into Pydantic models |
| **Typography & Design** | Google Fonts (*Outfit*, *Plus Jakarta Sans*, *Inter*) | High-contrast, glassmorphic emergency UX (Calm → Urgent → Relief) |
| **Testing** | Pytest, AnyIO | 31 comprehensive backend tests covering validation, triage, and safety |

---

## Project Structure

```text
golden-hour/
├── README.md                          ← Project overview & architecture summary
├── ARCHITECTURE.md                    ← Deep-dive: data flow, security boundaries, design phases
├── SUBMISSION.md                      ← Official competition submission package & video script
│
├── backend/                           ── Python / FastAPI ──────────────────────────────
│   ├── README.md                      ← Backend setup & API endpoint documentation
│   ├── requirements.txt               ← fastapi, uvicorn, openai, pydantic-settings, pytest
│   ├── .env.example                   ← Environment variables template
│   │
│   └── app/
│       ├── main.py                    ← FastAPI entry point & CORS configuration
│       ├── config.py                  ← Pydantic settings loading OPENAI_API_KEY
│       ├── models.py                  ← Pydantic models (Incident, ConfidenceScores, Actions, Timeline)
│       │
│       ├── prompts/
│       │   └── incident_extraction.txt← System prompt enforcing strict fact extraction
│       │
│       ├── routes/
│       │   ├── triage.py              ← POST /api/triage (immediate & enriched triage)
│       │   └── report.py              ← POST /api/report/draft, POST /api/report/submit, GET /api/report/timeline/{ref_id}
│       │
│       └── services/
│           ├── extraction.py          ← OpenAI Responses API engine (client.responses.parse)
│           ├── triage.py              ← Deterministic rule engine (verified bank URLs, 1930 numbers)
│           ├── complaint.py           ← Natural language complaint draft generator (no AI)
│           └── timeline.py            ← Dual-actor timeline builder & GH-DEMO-xxxxx ID generator
│
├── backend/tests/
│   ├── test_triage.py                 ← 17 tests: action cards, bank URL lookup, complaint drafts
│   └── test_validation.py             ← 14 tests: input validation, model safety, UTR requirements
│
├── frontend/                          ── React 18 + Vite ───────────────────────────────
│   ├── README.md                      ← Frontend setup & screen map
│   ├── index.html                     ← HTML shell with Google Fonts
│   ├── package.json                   ← Vite, React 18 dependencies
│   ├── vite.config.js                 ← Build configuration
│   │
│   └── src/
│       ├── main.jsx                   ← React root entry point
│       ├── App.jsx                    ← State-machine router
│       ├── index.css                  ← Glassmorphic design system (Calm, Urgent, Relief phases)
│       │
│       ├── api/
│       │   └── client.js              ← Fetch wrapper for FastAPI endpoints
│       │
│       ├── context/
│       │   └── AppContext.jsx         ← Global state machine with race condition protection
│       │
│       └── screens/
│           ├── IncidentInput.jsx      ← Screen 1: "Tell us what happened" + sample presets
│           ├── ActNow.jsx             ← Screen 2: 🚨 ACT NOW (3 immediate actions + While you act)
│           ├── ReportReady.jsx        ← Screen 3: "Your report is ready" (WE UNDERSTOOD + WE STILL NEED)
│           ├── Submission.jsx         ← Screen 4: "Incident report prepared" (GH-DEMO-xxxxx reference ID)
│           └── Timeline.jsx           ← Screen 5: Dual-actor timeline (YOU vs GOLDEN HOUR)
│
└── demo/
    └── scenarios.json                 ← Synthetic judge test scenarios & mock limitations
```

---

## Running Locally

### 1. Prerequisites
- Python 3.10+
- Node.js 18+
- An OpenAI API Key (configured in `backend/.env`)

### 2. Backend Setup
```bash
cd backend
# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate  # Windows (or source venv/bin/activate on Linux/Mac)

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your OPENAI_API_KEY

# Start backend server
python -m uvicorn app.main:app --reload --port 8000
```
Backend API will run at `http://localhost:8000` (Swagger Docs at `http://localhost:8000/docs`).

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend application will open at `http://localhost:5173`.

---

## Verified Judge Test Scenarios

| Scenario | Input | Extracted Result | Safety Check |
|:---|:---|:---|:---|
| **FedEx Scam** | `"Someone pretending to be FedEx sent me a link. I entered my card details and ₹40,000 was taken from my HDFC account two minutes ago."` | Amount: `₹40,000`<br/>Bank: `HDFC Bank`<br/>Method: `Phishing`<br/>Missing: `UTR Reference` | **PASSED** (Requires UTR before proceeding) |
| **UPI Collect** | `"I received a UPI collect request from someone claiming to be a customer service rep. I approved it thinking it was a refund, but ₹8,500 was deducted from my account immediately."` | Amount: `₹8,500`<br/>Bank: `Not provided (+ Add)`<br/>Method: `UPI fraud`<br/>Missing: `Bank & UTR` | **PASSED** (Allows inline manual entry) |
| **Ambiguous Scam** | `"I think someone may have scammed me."` | Amount: `None`<br/>Bank: `None`<br/>Method: `None`<br/>Missing: `All required fields` | **PASSED** (Zero hallucinations; fields remain `None`) |

---

## Safety, Privacy & Honesty Guardrails

1. **No Sensitive Data Persistence:** Golden Hour never accepts, requests, or stores personal passwords, OTPs, PINs, card CVVs, Aadhaar, or PAN numbers.
2. **Deterministic Contact Routing:** Phone numbers (1930) and bank fraud URLs are hardcoded in static, verified tables — never generated dynamically by an LLM.
3. **OpenAI Structured Outputs:** Extraction uses `client.responses.parse` with strict schema validation.
4. **Mandatory Simulation Disclosures:** All external submissions generate simulated reference numbers (`GH-DEMO-xxxxx`) with explicit prototype disclosures.
5. **Official Action Handoff:** The application concludes with clear links to official channels (`tel:1930` and `cybercrime.gov.in`).

---

## Running Automated Tests

```bash
cd backend
python -m pytest
```
Runs 31 automated tests covering input validation, triage actions, bank URL lookups, schema safety, and draft template formatting.

---

## Prototype Disclaimer

Golden Hour is an independent prototype created for the Build What Moves India competition.
It is **not** an official government portal and is not affiliated with the Ministry of Home Affairs, CFCFRMS, Indian banks, or police departments. It demonstrates how a citizen-first emergency reporting experience can work.
