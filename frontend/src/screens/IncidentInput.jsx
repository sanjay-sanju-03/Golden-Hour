import { useState } from "react";
import { useApp } from "../context/AppContext";
import { triage } from "../api/client";

const DEMO_PRESETS = [
  {
    id: "fedex",
    title: "FedEx delivery scam",
    amount: "₹40,000",
    icon: "📦",
    text: "Someone pretending to be FedEx sent me a link. I entered my card details and ₹40,000 was taken from my HDFC account two minutes ago."
  },
  {
    id: "upi",
    title: "UPI collect request",
    amount: "₹8,500",
    icon: "⚡",
    text: "I received a UPI collect request from someone claiming to be a customer service rep. I approved it thinking it was a refund, but ₹8,500 was deducted from my account immediately."
  },
  {
    id: "kyc",
    title: "Fake bank KYC call",
    amount: "₹22,000",
    icon: "📞",
    text: "I got a call from someone saying they were from my bank and that my KYC was expiring. They sent me a link to update KYC and ₹22,000 was debited from my account."
  }
];

export default function IncidentInput() {
  const { state, dispatch } = useApp();
  const [localStatement, setLocalStatement] = useState(state.statement || "");
  const [selectedPreset, setSelectedPreset] = useState(null);

  const MAX_CHARS = 1000;
  const isValid = localStatement.trim().length >= 5;

  function handleContinue(statementToUse) {
    const text = (typeof statementToUse === "string" ? statementToUse : localStatement).trim();
    if (text.length < 5) return;

    dispatch({ type: "SET_STATEMENT", payload: text });

    // Generate a unique ID for this triage request to prevent race conditions
    const requestId = Math.random().toString(36).substring(2, 15);
    
    // Immediately navigate to the Act Now screen
    dispatch({ type: "ACTNOW_IMMEDIATE", payload: { requestId } });

    // Fire the API call in the background
    triage(text)
      .then((result) => {
        dispatch({ 
          type: "TRIAGE_ENRICH_SUCCESS", 
          payload: { requestId, data: result } 
        });
      })
      .catch((err) => {
        dispatch({ 
          type: "TRIAGE_ENRICH_FAIL", 
          payload: { requestId, error: err.message } 
        });
      });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleContinue();
    }
  }

  function applyPreset(preset) {
    setSelectedPreset(preset.id);
    setLocalStatement(preset.text);
    const el = document.getElementById("incident-statement");
    if (el) {
      el.focus();
    }
  }

  return (
    <div className="screen screen-calm screen-enter">
      <div className="content-column">
        {/* Brand */}
        <div className="calm-brand-header">
          <div className="calm-brand-logo">
            <div className="calm-brand-dot" aria-hidden="true" />
            <span className="calm-brand-name">GOLDEN HOUR</span>
          </div>
          <span className="brand-pill">CITIZEN FIRST</span>
        </div>

        {/* Hero */}
        <div className="hero-typography">
          <h1 className="calm-heading">
            Stop the loss.<br />
            <span className="calm-heading-secondary">Then report it.</span>
          </h1>
          <p className="calm-subheading">
            You don't need to know what kind of fraud this is.<br />
            Just tell us what happened. We'll turn it into clear next steps.
          </p>
        </div>

        {/* Error (from previous attempts, if any) */}
        {state.triageFailed && state.screen === "input" && (
          <div className="error-banner" role="alert">
            <strong>System error.</strong> Please try submitting again.
          </div>
        )}

        {/* Text input box */}
        <div className="input-card-wrapper">
          <textarea
            id="incident-statement"
            className="calm-textarea"
            placeholder="Tell us what happened...&#10;&#10;Example: &quot;Someone called saying they were from my bank...&quot;"
            value={localStatement}
            onChange={(e) => {
              setLocalStatement(e.target.value.slice(0, MAX_CHARS));
              if (selectedPreset) setSelectedPreset(null);
            }}
            onKeyDown={handleKeyDown}
            aria-label="Describe what happened"
            autoFocus
          />
        </div>

        {/* Primary CTA */}
        <button
          id="continue-btn"
          className="btn-primary btn-calm"
          onClick={() => handleContinue()}
          disabled={!isValid}
          aria-label="Continue — get emergency actions"
        >
          CONTINUE →
        </button>

        {/* Emergency Reassurance Note */}
        <p className="emergency-reassurance-note">
          No account needed · No sensitive information required
        </p>

        {/* Sample Presets Section */}
        <div className="sample-divider">
          <span className="divider-line" />
          <span className="divider-text">TRY A SAMPLE INCIDENT</span>
          <span className="divider-line" />
        </div>

        <div className="sample-presets-grid" role="region" aria-label="Sample incident scenarios">
          {DEMO_PRESETS.map((preset) => {
            const isSelected = selectedPreset === preset.id;
            const isPrimary = preset.id === "fedex";
            return (
              <button
                key={preset.id}
                type="button"
                className={`sample-preset-card ${isPrimary ? "sample-preset-card-primary" : ""} ${isSelected ? "selected" : ""}`}
                onClick={() => applyPreset(preset)}
                aria-label={`Select sample: ${preset.title}`}
              >
                <div className="preset-card-top">
                  <span className="preset-icon" aria-hidden="true">{preset.icon}</span>
                  <span className="preset-card-title">{preset.title}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                  <span className="preset-card-amount">{preset.amount}</span>
                  {isSelected && <span style={{ color: "var(--relief-green)", fontSize: "0.78rem", fontWeight: "700" }}>✓ Selected</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Prototype notice */}
        <div className="prototype-notice prototype-notice-calm" role="note">
          Independent prototype · No government or bank connection · No real data transmitted to official systems
        </div>
      </div>
    </div>
  );
}
