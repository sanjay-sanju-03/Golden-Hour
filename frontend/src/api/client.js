/**
 * Golden Hour API Client
 * All OpenAI calls happen server-side. This only calls our FastAPI backend.
 */

const rawBase = import.meta.env.VITE_API_URL || "http://localhost:8000";
const API_BASE = rawBase.replace(/\/+$/, "");

async function post(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

async function get(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * POST /api/triage
 * @param {string} statement  Citizen's natural language description
 */
export async function triage(statement) {
  return post("/api/triage", { statement });
}

/**
 * POST /api/report/draft
 * @param {object} incident  Structured incident from triage
 * @param {string|null} transactionReference
 */
export async function getDraft(incident, transactionReference = null) {
  return post("/api/report/draft", {
    incident,
    transaction_reference: transactionReference,
  });
}

/**
 * POST /api/report/submit
 * ALWAYS SIMULATED — never calls any real government or bank system.
 */
export async function submitReport(incident, transactionReference, draftText, citizenActionsTaken) {
  return post("/api/report/submit", {
    incident,
    transaction_reference: transactionReference,
    draft_text: draftText,
    citizen_actions_taken: citizenActionsTaken,
  });
}

/**
 * GET /api/report/timeline/{referenceId}
 */
export async function getTimeline(referenceId) {
  return get(`/api/report/timeline/${referenceId}`);
}
