# Golden Hour — Architecture

## Principle

> **LLM extracts. Application logic decides. Citizen confirms.**

The OpenAI model is a narrow extraction engine — it converts unstructured text to structured JSON.
It does not decide what actions to take. It does not contact external systems.
All workflow decisions are deterministic application code.

---

## Component Map

```
┌─────────────────────────────────────────────────────┐
│                    Browser (React)                   │
│                                                      │
│  IncidentInput → ActNow → ReportReady → Submission   │
│                              ↕                       │
│                          Timeline                    │
│                                                      │
│  AppContext (useReducer state machine)               │
│  api/client.js → fetch → FastAPI                     │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP/JSON (localhost:8000)
                      ↓
┌─────────────────────────────────────────────────────┐
│                  FastAPI Backend                      │
│                                                      │
│  POST /api/triage                                    │
│    ├── services/extraction.py → OpenAI               │
│    └── services/triage.py (deterministic rules)      │
│                                                      │
│  POST /api/report/draft                              │
│    └── services/complaint.py (template, no AI)       │
│                                                      │
│  POST /api/report/submit  (ALWAYS SIMULATED)         │
│    └── services/timeline.py → in-memory store        │
│                                                      │
│  GET  /api/report/timeline/{reference_id}            │
│    └── in-memory timeline store                      │
└─────────────────────┬───────────────────────────────┘
                      │
             ┌────────┴────────┐
             ↓                 ↓
       OpenAI API         Deterministic
       (Responses API)     rule engine
       Incident model      TriageAction[]
             │                 │
             └────────┬────────┘
                      ↓
              TriageResponse
              (incident + actions)
```

---

## Data Flow

### 1. Triage (POST /api/triage)

```
citizen statement (string)
    ↓
OpenAI client.responses.parse(
    model="gpt-4o-mini",
    text_format=Incident  ← Pydantic model
)
    ↓
Incident (structured, nullable fields)
    ↓
build_triage_actions(incident) ← deterministic
    ↓
TriageResponse { incident, actions }
```

### 2. Draft (POST /api/report/draft)

```
Incident + optional transaction_reference
    ↓
generate_draft() ← template logic, NO AI
    ↓
DraftResponse { draft_text, based_on_fields }
```

### 3. Submit (POST /api/report/submit) — ALWAYS SIMULATED

```
SubmitRequest { incident, transaction_reference, draft_text, citizen_actions_taken }
    ↓
generate_reference_id() → "GH-DEMO-xxxxx"
    ↓
build_timeline(request, reference_id) → TimelineResponse
    ↓
Store in _timeline_store (in-memory dict)
    ↓
SubmitResponse { success: true, reference_id, simulated: true }
```

---

## Extraction Rules

The system prompt (`prompts/incident_extraction.txt`) enforces:

1. Extract ONLY facts explicitly stated
2. Never fabricate
3. Missing → null
4. No legal advice
5. No external action claims
6. No money-frozen claims
7. No government submission claims
8. No inferred timestamps
9. Conservative classification
10. Factual, neutral complaint summary
11. No unsupplied sensitive identifiers
12. No certainty from uncertainty
13. Confidence scores per field

---

## Security Boundaries

```
Browser                 FastAPI                 OpenAI
  │                       │                       │
  │  statement (text)     │                       │
  ├──────────────────────►│                       │
  │                       │  statement + prompt   │
  │                       ├──────────────────────►│
  │                       │  Incident JSON        │
  │                       │◄──────────────────────│
  │  TriageResponse       │                       │
  │◄──────────────────────│                       │
  │                       │                       │
  └── NO API KEY          └── API KEY STAYS HERE  │
```

The OpenAI API key never leaves the backend process.
The browser never calls OpenAI directly.

---

## Design Phases

| Phase | Screen | Emotion | Palette |
|-------|--------|---------|---------|
| 1 — Calm | Incident Input | Clarity, focus | Deep navy, indigo accent |
| 2 — Urgent | Act Now | Emergency, action | Deep red, orange |
| 3 — Relief | Report + Timeline | Resolution, clarity | Deep green, teal |

---

## What Golden Hour Explicitly Does NOT Do

- Contact 1930
- Contact any bank
- Freeze any account
- File any complaint with CFCFRMS
- Connect to any government system
- Store any personal data
- Use real financial credentials
- Claim official status
