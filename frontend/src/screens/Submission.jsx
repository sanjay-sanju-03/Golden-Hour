import { useState } from "react";
import { useApp } from "../context/AppContext";
import { getTimeline } from "../api/client";

export default function Submission() {
  const { state, dispatch } = useApp();
  const { referenceId, incident, actions } = state;
  const [copied, setCopied] = useState(false);

  const bankAction = actions.find(a => a.id === "contact_bank");
  const bankName = incident?.bank_or_provider;

  function handleCopyRef() {
    if (referenceId && navigator.clipboard) {
      navigator.clipboard.writeText(referenceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleViewTimeline() {
    dispatch({ type: "TIMELINE_START" });
    try {
      const timeline = await getTimeline(referenceId);
      dispatch({ type: "TIMELINE_SUCCESS", payload: timeline });
    } catch {
      // Build a synthetic timeline from state
      dispatch({
        type: "TIMELINE_SUCCESS",
        payload: {
          reference_id: referenceId,
          incident_summary: incident?.complaint_summary || "Financial cyber fraud incident.",
          timeline: [],
          incident_reconstruction: ["Suspicious contact received", "Details entered", "₹ debited", "Golden Hour activated"],
          simulated: true,
        },
      });
    }
  }

  function handleStartOver() {
    dispatch({ type: "RESET" });
  }

  return (
    <div className="screen screen-relief screen-enter">
      <div className="content-column">
        {/* Hero */}
        <div className="submission-hero glass-card">
          <div className="submission-check" aria-hidden="true">✓</div>
          <h1 className="submission-title">Incident report prepared</h1>
          <p style={{ color: "var(--relief-muted)", fontSize: "0.95rem", marginBottom: "0.5rem" }}>
            Your prototype report is ready.
          </p>
          <div style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
            Prototype reference identifier:
          </div>
          
          <div className="ref-id-row">
            <div className="ref-id-box" aria-label={`Reference ID: ${referenceId}`}>
              {referenceId}
            </div>
            <button
              type="button"
              className="btn-copy-ref"
              onClick={handleCopyRef}
              aria-label="Copy reference ID"
            >
              {copied ? "✓ Copied" : "📋 Copy"}
            </button>
          </div>

          <div style={{ marginTop: "1rem" }}>
            <span className="status-badge">
              <span aria-hidden="true">●</span> Ready to complete through official channels
            </span>
          </div>
        </div>

        {/* MANDATORY simulation disclaimer */}
        <div className="simulation-disclaimer" role="note" aria-label="Prototype simulation notice">
          <strong>⚠️ Prototype simulation</strong>
          <p style={{ marginTop: "0.25rem", marginBottom: "0.35rem" }}>
            Golden Hour is not connected to any government system, bank, police department, 1930 helpline, or CFCFRMS. No real report has been transmitted.
          </p>
          <p style={{ fontWeight: "600", color: "#e2e8f0" }}>
            This prototype demonstrates a victim-first reporting experience.
          </p>
        </div>

        {/* What to actually do */}
        <div className="what-next-section glass-card">
          <div className="what-next-title">What to actually do now:</div>
          
          {/* Step 1: 1930 */}
          <div className="what-next-item">
            <div className="what-next-num">01</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                <strong>Call 1930</strong>
                <a href="tel:1930" className="what-next-action-btn">
                  📞 CALL 1930
                </a>
              </div>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", marginTop: "0.25rem" }}>
                India's national financial cyber-fraud helpline for rapid coordination.
              </p>
            </div>
          </div>
          
          {/* Step 2: Bank */}
          <div className="what-next-item">
            <div className="what-next-num">02</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                <strong>Report the unauthorized transaction to your bank</strong>
                {bankAction?.url && !bankAction?.simulated ? (
                  <a href={bankAction.url} target="_blank" rel="noopener noreferrer" className="what-next-action-btn">
                    🔗 OPEN {bankName ? bankName.toUpperCase() : "BANK"}
                  </a>
                ) : (
                  <span className="what-next-tag">Official Channel</span>
                )}
              </div>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", marginTop: "0.25rem" }}>
                Use your bank's official fraud-reporting channel and ask what immediate protective measures are available.
              </p>
            </div>
          </div>

          {/* Step 3: Evidence */}
          <div className="what-next-item">
            <div className="what-next-num">03</div>
            <div style={{ flex: 1 }}>
              <strong>Preserve your evidence</strong>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", marginTop: "0.25rem" }}>
                Keep SMS alerts · transaction details · UTR/reference · call records · suspicious links · screenshots.
              </p>
            </div>
          </div>

          {/* Step 4: cybercrime.gov.in */}
          <div className="what-next-item">
            <div className="what-next-num">04</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                <strong>Complete the official cybercrime report</strong>
                <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="what-next-action-btn">
                  🌐 OPEN CYBERCRIME.GOV.IN
                </a>
              </div>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", marginTop: "0.25rem" }}>
                Complete your official filing on cybercrime.gov.in — use the information prepared by Golden Hour where applicable.
              </p>
            </div>
          </div>
        </div>

        {/* Timeline CTA */}
        <div className="submission-actions">
          <button
            id="view-timeline-btn"
            className="btn-primary btn-relief"
            onClick={handleViewTimeline}
            aria-label="View your incident timeline"
          >
            View Incident Timeline →
          </button>
          <button
            className="btn-ghost"
            onClick={handleStartOver}
            aria-label="Start over with a new incident"
          >
            ↺ Start Over with New Incident
          </button>
        </div>
      </div>
    </div>
  );
}
