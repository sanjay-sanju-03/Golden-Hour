# Golden Hour — Frontend

React 18 · Vite · Vanilla CSS · 3-phase design system

## Setup

```bash
npm install
npm run dev
# → http://localhost:5173
```

Requires backend running at http://localhost:8000 (configure via `.env`).

## Environment

```
VITE_API_URL=http://localhost:8000
```

## Screens

| Screen | Phase | Description |
|--------|-------|-------------|
| `IncidentInput` | Calm | Natural-language statement entry |
| `ActNow` | Urgent | 🚨 Emergency action cards + background prep |
| `ReportReady` | Relief | Review extracted fields + edit draft |
| `Submission` | Relief | Reference ID + mandatory prototype disclaimer |
| `Timeline` | Relief | YOU vs GOLDEN HOUR event timeline |

## Design Phases

- **Phase 1 — Calm** (navy/indigo): Focus the citizen, reduce panic
- **Phase 2 — Urgent** (red/orange): Drive immediate action
- **Phase 3 — Relief** (green/teal): Structured resolution

## Build for Production

```bash
npm run build
# Output: dist/
```
