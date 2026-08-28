import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { submitReport } from "../api/client";

const EVIDENCE_ITEMS = [
  { id: "sms", label: "Transaction SMS / Bank alert", hint: "Screenshot or note the exact amount and time" },
  { id: "utr", label: "UTR / Reference number", hint: "Usually in the transaction SMS or bank app" },
  { id: "link", label: "Suspicious link", hint: "Do NOT click it again — screenshot the URL" },
  { id: "caller", label: "Caller ID / sender number", hint: "Phone number or email that contacted you" },
  { id: "screenshots", label: "Screenshots", hint: "Of the message, link, or app screen" },
  { id: "recording", label: "Call recording", hint: "If your phone records calls automatically" },
];

export default function ReportReady() {
  const { state, dispatch } = useApp();
  const { incident, draftText, transactionReference, draftLoading, citizenActionsTaken } = state;

  const [localRef, setLocalRef] = useState(transactionReference || "");
  const [localBank, setLocalBank] = useState(incident?.bank_or_provider || "");
  const [editingBank, setEditingBank] = useState(false);
  const [localStatement, setLocalStatement] = useState("");
  const [showWhyUtr, setShowWhyUtr] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [evidenceChecked, setEvidenceChecked] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (draftText && draftText.includes("### YOUR STATEMENT")) {
      const extracted = draftText.split("### YOUR STATEMENT")[1].trim();
      setLocalStatement(extracted || state.statement || "");
    } else if (state.statement && !localStatement) {
      setLocalStatement(state.statement);
    }
  }, [draftText, state.statement]);

  const amountDisplay = incident?.amount
    ? `₹${Number(incident.amount).toLocaleString("en-IN")} ${incident.currency || "INR"}`
    : null;

  const methodDisplay = {
    phishing: "Phishing",
    vishing: "Vishing (voice call)",
    impersonation: "Impersonation",
    upi_fraud: "UPI fraud",
    card_fraud: "Card fraud",
    sim_swap: "SIM swap",
    malware: "Malware",
    investment_fraud: "Investment fraud",
    lottery_fraud: "Lottery / prize fraud",
    job_fraud: "Job fraud",
    kyc_fraud: "KYC impersonation",
    other: "Other fraud",
  }[incident?.fraud_method] || incident?.fraud_method;

  const formatDraft = (text) => {
    if (!text) return null;
    const sections = text.split(/(?=###\s+)/g);
    return sections.map((sec, idx) => {
      const lines = sec.trim().split("\n");
      const header = lines[0]?.startsWith("### ") ? lines[0].replace("### ", "").trim() : null;
      const body = header ? lines.slice(1).join("\n").trim() : lines.join("\n").trim();
      if (!body && !header) return null;
      return (
        <div key={idx} className="draft-section-block">
          {header && <h4 className="draft-section-heading">{header}</h4>}
          {body && <div className="draft-section-text">{body}</div>}
        </div>
      );
    });
  };

  function handleCopyDraft() {
    const fullDraft = draftText && draftText.includes("### YOUR STATEMENT") 
      ? draftText.split("### YOUR STATEMENT")[0] + "### YOUR STATEMENT\n" + localStatement
      : draftText || incident?.complaint_summary || "";
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleSubmit() {
    if (submitting) return;
    
    if (!localRef.trim()) {
      setError("Please provide the Transaction / UTR reference number before proceeding.");
      const el = document.getElementById("utr-input");
      if (el) el.focus();
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const updatedIncident = {
        ...incident,
        bank_or_provider: localBank || incident?.bank_or_provider,
      };

      const finalDraft = draftText && draftText.includes("### YOUR STATEMENT") 
        ? draftText.split("### YOUR STATEMENT")[0] + "### YOUR STATEMENT\n" + localStatement
        : draftText || incident?.complaint_summary || "";
        
      const result = await submitReport(
        updatedIncident,
        localRef.trim(),
        finalDraft,
        citizenActionsTaken
      );
      dispatch({ type: "SUBMIT_SUCCESS", payload: result });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="screen screen-relief screen-enter">
      <div className="content-column">
        <div className="relief-header">
          <div className="relief-eyebrow">✓ Report prepared</div>
          <h1 className="relief-title">Your report is ready</h1>
          <p className="relief-subtitle">Review everything before you confirm.</p>
        </div>

        <div className="glass-card relief-summary-card">
          <div className="card-header-row">
            <h3 className="card-header-title">WE UNDERSTOOD</h3>
          </div>
          <div className="incident-fields" role="region" aria-label="Extracted incident details">
            <div className="incident-field">
              <span className="field-label">Incident Type</span>
              <span className="field-value">Financial cyber fraud <span className="badge-ai-inline">AI detected</span></span>
            </div>
            <div className="incident-field">
              <span className="field-label">Fraud Method</span>
              <span className="field-value">
                {methodDisplay ? <>{methodDisplay} <span className="badge-ai-inline">AI detected</span></> : <span className="field-missing">Not provided · Needs confirmation</span>}
              </span>
            </div>
            <div className="incident-field">
              <span className="field-label">Amount</span>
              <span className="field-value field-value-amount">
                {amountDisplay ? <>{amountDisplay} <span className="badge-ai-inline">AI detected</span></> : <span className="field-missing">Not provided · Needs confirmation</span>}
              </span>
            </div>
            <div className="incident-field">
              <span className="field-label">Bank / Provider</span>
              <span className="field-value">
                {localBank ? <>{localBank} <span className="badge-ai-inline">AI detected</span></> : editingBank ? (
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <input type="text" className="field-inline-input" placeholder="e.g. HDFC / SBI / Paytm" value={localBank} onChange={e => setLocalBank(e.target.value)} autoFocus />
                    <button type="button" className="btn-inline-save" onClick={() => setEditingBank(false)}>Save</button>
                  </div>
                ) : <span className="field-missing">Not provided <button type="button" className="btn-add-inline" onClick={() => setEditingBank(true)}>+ Add</button></span>}
              </span>
            </div>
            <div className="incident-field">
              <span className="field-label">Time of Incident</span>
              <span className="field-value">{incident?.incident_time_text ? <>{incident.incident_time_text} <span className="badge-ai-inline">AI detected</span></> : <span className="field-missing">Not provided · Needs confirmation</span>}</span>
            </div>
            {incident?.phone_or_sender && (
              <div className="incident-field">
                <span className="field-label">Sender / Caller</span>
                <span className="field-value">{incident.phone_or_sender} <span className="badge-ai-inline">AI detected</span></span>
              </div>
            )}
            {incident?.suspicious_url && (
              <div className="incident-field">
                <span className="field-label">Suspicious Link</span>
                <span className="field-value">{incident.suspicious_url} <span className="badge-ai-inline">AI detected</span></span>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card missing-info-card">
          <div className="missing-header-row">
            <span className="missing-icon" aria-hidden="true">⚠️</span>
            <h3 className="missing-title">WE STILL NEED</h3>
            <span className="badge-required-pill" style={{ marginLeft: "auto" }}>Required to continue</span>
          </div>
          <div className="missing-label">Transaction / UTR reference</div>
          <input id="utr-input" className="field-input utr-input-field" placeholder="Enter UTR / UPI Reference ID (e.g. 423456789012 or T2408241234)" value={localRef} onChange={e => { setLocalRef(e.target.value); dispatch({ type: "SET_TRANSACTION_REF", payload: e.target.value }); if (error) setError(null); }} aria-label="Transaction or UTR reference number" required />
          <p className="trust-note"><strong>We won't guess. You stay in control.</strong> Enter the exact transaction reference from your bank/payment record.</p>
          <button type="button" className="why-utr-toggle" onClick={() => setShowWhyUtr(!showWhyUtr)} aria-expanded={showWhyUtr}>Why do we need this? {showWhyUtr ? "▴" : "▾"}</button>
          {showWhyUtr && <p className="why-utr-desc">The transaction/reference number helps connect your report directly to the specific financial movement in banking and police investigation records.</p>}
        </div>

        <div className="glass-card draft-card">
          <div className="draft-label">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ fontWeight: "700", color: "var(--white)", letterSpacing: "0.04em" }}>REPORT DRAFT</span>
              <span className="prepared-by-pill">Prepared by Golden Hour</span>
            </div>
            <button type="button" className="btn-copy-draft" onClick={handleCopyDraft} aria-label="Copy draft text to clipboard">{copied ? "✓ Copied" : "📋 Copy Draft"}</button>
          </div>
          <div className="draft-box">
            {draftLoading ? (
              <div className="draft-loading-state">
                <div className="spinner" style={{ borderTopColor: "var(--relief-green)" }} />
                <span>Preparing report draft...</span>
              </div>
            ) : (
              <div className="draft-content">
                {formatDraft(draftText?.split("### YOUR STATEMENT")[0])}
                <div className="draft-evidence-row">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontWeight: "600", color: "#94a3b8" }}>{Object.keys(evidenceChecked).length > 0 ? `Evidence attached (${Object.keys(evidenceChecked).length} items)` : "No evidence added yet"}</span>
                    <button type="button" className="btn-add-evidence" onClick={() => setShowEvidence(true)}>+ Add evidence</button>
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "0.25rem" }}>Add screenshots, transaction messages, links, or records before completing the report.</p>
                </div>
                <h4 className="draft-section-heading" style={{ marginTop: "1.5rem" }}>YOUR STATEMENT</h4>
                <textarea className="field-input statement-textarea" value={localStatement} onChange={e => setLocalStatement(e.target.value)} placeholder="Add any additional details here..." aria-label="Your statement" />
              </div>
            )}
          </div>
        </div>

        {error && <div className="error-banner" role="alert" style={{ marginTop: "1rem" }}>{error}</div>}

        <div className="report-actions">
          <button id="submit-report-btn" className="btn-primary btn-relief" onClick={handleSubmit} disabled={submitting} aria-label="Review and confirm report">
            {submitting ? <><div className="spinner" style={{ borderTopColor: "#050d0a", marginRight: "0.5rem" }} /> Preparing submission...</> : "Review & Confirm →"}
          </button>
          <div style={{ textAlign: "center", marginTop: "1rem" }}>
            <button type="button" className="btn-ghost" onClick={() => dispatch({ type: "SET_SCREEN", payload: "actnow" })} aria-label="Go back to Act Now screen">← Back to ACT NOW</button>
          </div>
          <div className="prototype-simulation-footer">Prototype simulation · No data is transmitted to government servers.</div>
        </div>
      </div>

      {showEvidence && (
        <div className="evidence-overlay" role="dialog" aria-modal="true" aria-label="Evidence checklist" onClick={e => { if (e.target === e.currentTarget) setShowEvidence(false); }}>
          <div className="evidence-modal">
            <h3>📎 Evidence checklist</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--calm-muted)", marginBottom: "1rem" }}>Select all records you have preserved for this report:</p>
            {EVIDENCE_ITEMS.map(item => (
              <div key={item.id} className="evidence-item">
                <div className={`evidence-checkbox ${evidenceChecked[item.id] ? "checked" : ""}`} role="checkbox" aria-checked={!!evidenceChecked[item.id]} tabIndex={0} onClick={() => setEvidenceChecked(p => ({ ...p, [item.id]: !p[item.id] }))} onKeyDown={e => e.key === " " && setEvidenceChecked(p => ({ ...p, [item.id]: !p[item.id] }))} aria-label={item.label}>
                  {evidenceChecked[item.id] && "✓"}
                </div>
                <div>
                  <div className="evidence-label">{item.label}</div>
                  <div className="evidence-hint">{item.hint}</div>
                </div>
              </div>
            ))}
            <button type="button" className="evidence-close-btn" onClick={() => setShowEvidence(false)} aria-label="Save evidence checklist">Save Attached Evidence</button>
          </div>
        </div>
      )}
    </div>
  );
}
