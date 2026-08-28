import { useState } from "react";
import { useApp } from "../context/AppContext";
import { getDraft } from "../api/client";

const EVIDENCE_ITEMS = [
  { id: "sms", label: "Transaction SMS / Bank alert", hint: "Screenshot or note the exact amount and time" },
  { id: "utr", label: "UTR / Reference number", hint: "Usually in the transaction SMS or bank app" },
  { id: "link", label: "Suspicious link", hint: "Do NOT click it again — screenshot the URL" },
  { id: "caller", label: "Caller ID / sender number", hint: "Phone number or email that contacted you" },
  { id: "screenshots", label: "Screenshots", hint: "Of the message, link, or app screen" },
  { id: "recording", label: "Call recording", hint: "If your phone records calls automatically" },
];

export default function ActNow() {
  const { state, dispatch } = useApp();
  const { incident, actions, triageEnriching, triageReady, triageFailed } = state;

  const [actionsTaken, setActionsTaken] = useState({});
  const [showEvidence, setShowEvidence] = useState(false);
  const [evidenceChecked, setEvidenceChecked] = useState({});
  const [openWhy, setOpenWhy] = useState({}); // action.id -> boolean
  const [showWhyActions, setShowWhyActions] = useState(false);

  function handleActionTaken(actionId) {
    setActionsTaken(prev => ({ ...prev, [actionId]: true }));
    dispatch({ type: "CITIZEN_ACTION_TAKEN", payload: actionId });
  }

  function toggleWhy(actionId) {
    setOpenWhy(prev => ({ ...prev, [actionId]: !prev[actionId] }));
  }

  async function handleViewReport() {
    dispatch({ type: "DRAFT_START" });
    dispatch({ type: "GO_TO_REPORT" });
    try {
      const draft = await getDraft(incident || {}, state.transactionReference || null);
      dispatch({ type: "DRAFT_SUCCESS", payload: draft });
    } catch {
      // Fallback draft from incident summary
      dispatch({ type: "DRAFT_SUCCESS", payload: { draft_text: incident?.complaint_summary || "" } });
    }
  }

  const bank = incident?.bank_or_provider;
  const amount = incident?.amount ? `₹${Number(incident.amount).toLocaleString("en-IN")}` : null;
  const timeText = incident?.incident_time_text ? `reported ${incident.incident_time_text}` : "reported just now";

  const WHY_EXPLANATIONS = {
    call_1930: "Use India's financial cyber-fraud reporting helpline for immediate reporting.",
    contact_bank: "Promptly report the unauthorized electronic transaction through your bank's official channel.",
    preserve_evidence: "Keep relevant transaction details, messages, links and screenshots available.",
    cybercrime_portal: "India's official National Cyber Crime Reporting Portal. Golden Hour prepares your structured report for submission here."
  };

  function ActionButton({ action }) {
    const taken = actionsTaken[action.id];

    if (taken) {
      return (
        <span className="action-taken-badge" aria-label={`${action.title} — action recorded`}>
          ✓ {action.id === "call_1930" ? "Call action opened" : "Action opened"}
        </span>
      );
    }

    if (action.id === "call_1930") {
      return (
        <a
          href={action.url}
          className="action-btn action-btn-call"
          onClick={() => handleActionTaken(action.id)}
          aria-label="Call 1930 — India's cyber fraud helpline"
        >
          📞 CALL 1930
        </a>
      );
    }

    if (action.id === "contact_bank") {
      return action.url && !action.simulated ? (
        <a
          href={action.url}
          target="_blank"
          rel="noopener noreferrer"
          className="action-btn action-btn-bank"
          onClick={() => handleActionTaken(action.id)}
          aria-label={`Open ${bank || "bank"} official contact page`}
        >
          🔗 OPEN OFFICIAL CONTACT
        </a>
      ) : (
        <button
          className="action-btn action-btn-bank"
          onClick={() => handleActionTaken(action.id)}
          aria-label="Open bank contact — prototype simulation"
        >
          🔗 OPEN OFFICIAL CONTACT
          {action.simulated && <span className="simulated-tag">prototype</span>}
        </button>
      );
    }

    if (action.id === "preserve_evidence") {
      return (
        <button
          className="action-btn action-btn-evidence"
          onClick={() => { setShowEvidence(true); handleActionTaken(action.id); }}
          aria-label="View evidence checklist"
          aria-expanded={showEvidence}
        >
          📋 VIEW CHECKLIST
        </button>
      );
    }

    if (action.id === "cybercrime_portal") {
      return (
        <a
          href={action.url}
          target="_blank"
          rel="noopener noreferrer"
          className="action-btn action-btn-portal"
          onClick={() => handleActionTaken(action.id)}
          aria-label="Open cybercrime.gov.in — official national portal"
        >
          🌐 OPEN OFFICIAL PORTAL
        </a>
      );
    }

    return null;
  }

  // Separate immediate emergency actions from the formal reporting portal
  const immediateActions = actions.filter(a => a.id !== "cybercrime_portal").slice(0, 3);
  const portalAction = actions.find(a => a.id === "cybercrime_portal") || {
    id: "cybercrime_portal",
    title: "File on cybercrime.gov.in",
    description: "National Cyber Crime Reporting Portal",
    url: "https://cybercrime.gov.in",
  };

  const completedImmediate = immediateActions.filter(a => actionsTaken[a.id]).length;

  function scrollToActions() {
    const el = document.getElementById("immediate-actions-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="screen screen-urgent screen-enter">
      <div className="content-column">
        {/* Hero */}
        <div className="urgent-hero">
          <span className="urgent-emoji" aria-hidden="true">🚨</span>
          <h1 className="urgent-title">ACT NOW</h1>
          <p className="urgent-subtitle">
            If money has just left your account, act immediately.
          </p>
          {amount && (
            <div className="urgent-badge-container">
              <div className="urgent-amount-hero">{amount}</div>
              <div className="urgent-bank-badge">
                {bank ? `${bank} · ` : ""}{timeText}
              </div>
            </div>
          )}
        </div>

        {/* Action counter */}
        <div className="action-counter-bar">
          <span className="counter-text">
            <strong>{completedImmediate}</strong> of <strong>3</strong> immediate actions initiated
          </span>
          <div className="counter-track">
            <div 
              className="counter-fill" 
              style={{ width: `${Math.min(100, (completedImmediate / 3) * 100)}%` }} 
            />
          </div>
        </div>

        {/* 3 Immediate Action cards */}
        <div 
          id="immediate-actions-section" 
          className="actions-grid" 
          role="list" 
          aria-label="Immediate emergency actions"
        >
          {immediateActions.map((action, i) => {
            const isBank = action.id === "contact_bank";
            const displayTitle = isBank && bank ? `Report to ${bank}` : action.title;
            const displaySub = isBank 
              ? "Report the unauthorized transaction" 
              : action.id === "call_1930" 
              ? "Immediate financial cyber-fraud reporting" 
              : "Keep transaction messages, UTR/reference, links and screenshots.";

            return (
              <div
                key={action.id}
                className={i === 0 ? "action-card action-card-primary" : "action-card action-card-secondary"}
                role="listitem"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <span className="action-number" aria-hidden="true">0{i + 1}</span>
                </div>
                <h2 className="action-title">{displayTitle}</h2>
                <p className="action-subtitle-text">{displaySub}</p>
                
                <ActionButton action={action} />
                
                <button 
                  type="button"
                  className="why-toggle-btn"
                  onClick={() => toggleWhy(action.id)}
                  aria-expanded={openWhy[action.id]}
                >
                  Why? {openWhy[action.id] ? "▴" : "▾"}
                </button>
                
                {openWhy[action.id] && (
                  <p className="action-desc" style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
                    {WHY_EXPLANATIONS[action.id] || action.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Why these actions? Unified Drawer */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <button
            type="button"
            className="why-actions-drawer-toggle"
            onClick={() => setShowWhyActions(prev => !prev)}
            aria-expanded={showWhyActions}
          >
            Why these actions? {showWhyActions ? "▴" : "▾"}
          </button>
          {showWhyActions && (
            <div className="why-actions-drawer-content">
              <div className="why-drawer-row">
                <strong>1930:</strong> Immediate financial cyber-fraud reporting helpline to coordinate inter-bank freezing.
              </div>
              <div className="why-drawer-row">
                <strong>Bank:</strong> Report the unauthorized transaction through your bank's official fraud-reporting channel.
              </div>
              <div className="why-drawer-row">
                <strong>Evidence:</strong> Keep transaction details, messages and screenshots available for investigation.
              </div>
            </div>
          )}
        </div>

        {/* Avoid Further Loss Warning Card */}
        <div className="glass-card avoid-loss-card" role="region" aria-label="Avoid further loss warning">
          <div className="avoid-loss-header">
            <span className="avoid-loss-icon" aria-hidden="true">🛡️</span>
            <h3 className="avoid-loss-title">Avoid further loss</h3>
          </div>
          <ul className="avoid-loss-list">
            <li><strong>Don't send more money</strong> — fraudsters often invent "cancellation fees" or "tax refunds."</li>
            <li><strong>Don't share OTPs or passwords</strong> — legitimate banks and police will never ask for them.</li>
            <li><strong>Don't continue with the suspected scammer</strong> — disconnect calls and stop replying.</li>
            <li><strong>Don't delete relevant evidence</strong> — keep SMS alerts, caller numbers, and links intact.</li>
          </ul>
        </div>

        {/* Meanwhile — Parallel AI Processing */}
        <div className="meanwhile-section" aria-label="Background report preparation status">
          <div className="meanwhile-label">⚡ WHILE YOU ACT</div>
          
          {triageEnriching && (
            <div className="while-you-act-status">
              <div className="progress-step" aria-live="polite">
                <div className="spinner" style={{ borderTopColor: "var(--gold)" }} aria-hidden="true" />
                <span className="step-text-waiting">
                  While you act, we're preparing your report in parallel...
                </span>
              </div>
              <div className="while-you-act-checklist">
                <div className="checklist-item done">✓ Statement received</div>
                <div className="checklist-item in-progress">⏳ Structuring incident facts & amount...</div>
                <div className="checklist-item pending">○ Preparing structured report...</div>
              </div>
            </div>
          )}

          {triageReady && (
            <div className="while-you-act-status">
              <div className="while-you-act-checklist" style={{ marginBottom: "1.25rem" }}>
                <div className="checklist-item done">✓ Incident understood</div>
                <div className="checklist-item done">✓ Structured report prepared</div>
                <div className="checklist-item done">✓ Missing information identified</div>
              </div>
              <p style={{ fontSize: "0.88rem", color: "#cbd5e1", marginBottom: "1rem", lineHeight: "1.5" }}>
                While you act, we're preparing your report in parallel.
              </p>

              <div className="continue-flow-box">
                <h4 className="continue-flow-heading">Ready to continue?</h4>
                <button
                  id="view-report-btn"
                  className="meanwhile-continue-btn"
                  onClick={handleViewReport}
                  aria-label="I've taken the immediate actions — continue to report"
                >
                  I've taken the immediate actions →
                </button>
                <button
                  type="button"
                  className="not-yet-btn"
                  onClick={scrollToActions}
                >
                  Not yet — review actions above
                </button>
              </div>
            </div>
          )}

          {triageFailed && (
            <div className="while-you-act-status">
              <p style={{ fontSize: "0.85rem", color: "var(--urgent-muted)", marginBottom: "1rem" }}>
                We had trouble classifying the specific details of your incident, but you can still draft a report.
              </p>
              <button
                id="view-report-btn"
                className="meanwhile-continue-btn"
                onClick={handleViewReport}
                aria-label="Write a report manually"
              >
                I've secured my account — draft report manually →
              </button>
            </div>
          )}
        </div>

        {/* When you're ready section (Action 04) */}
        <div className="when-ready-section" role="region" aria-label="Formal reporting step">
          <div className="when-ready-label">WHEN YOU'RE READY</div>
          <div className="action-card action-card-tertiary" style={{ marginTop: "0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <span className="action-number" aria-hidden="true">04</span>
            </div>
            <h2 className="action-title">File on cybercrime.gov.in</h2>
            <p className="action-subtitle-text">National Cyber Crime Reporting Portal</p>
            <ActionButton action={portalAction} />
            <button 
              type="button"
              className="why-toggle-btn"
              onClick={() => toggleWhy(portalAction.id)}
              aria-expanded={openWhy[portalAction.id]}
            >
              Why? {openWhy[portalAction.id] ? "▴" : "▾"}
            </button>
            {openWhy[portalAction.id] && (
              <p className="action-desc" style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
                {WHY_EXPLANATIONS[portalAction.id]}
              </p>
            )}
          </div>
        </div>

        {/* Prototype notice */}
        <div className="prototype-notice">
          Independent prototype · External government and bank interactions are simulated ·
          Golden Hour has not contacted 1930, your bank, or any government system.
        </div>
      </div>

      {/* Evidence modal */}
      {showEvidence && (
        <div
          className="evidence-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Evidence checklist"
          onClick={e => { if (e.target === e.currentTarget) setShowEvidence(false); }}
        >
          <div className="evidence-modal">
            <h3>📎 Evidence checklist</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--calm-muted)", marginBottom: "1rem" }}>
              Secure these before they disappear. Do not delete any messages.
            </p>
            {EVIDENCE_ITEMS.map(item => (
              <div key={item.id} className="evidence-item">
                <div
                  className={`evidence-checkbox ${evidenceChecked[item.id] ? "checked" : ""}`}
                  role="checkbox"
                  aria-checked={!!evidenceChecked[item.id]}
                  tabIndex={0}
                  onClick={() => setEvidenceChecked(p => ({ ...p, [item.id]: !p[item.id] }))}
                  onKeyDown={e => e.key === " " && setEvidenceChecked(p => ({ ...p, [item.id]: !p[item.id] }))}
                  aria-label={item.label}
                >
                  {evidenceChecked[item.id] && "✓"}
                </div>
                <div>
                  <div className="evidence-label">{item.label}</div>
                  <div className="evidence-hint">{item.hint}</div>
                </div>
              </div>
            ))}
            <button
              className="evidence-close-btn"
              onClick={() => setShowEvidence(false)}
              aria-label="Close evidence checklist"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
