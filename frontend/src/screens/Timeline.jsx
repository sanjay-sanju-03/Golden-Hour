import { useApp } from "../context/AppContext";

function TimelineEvent({ event, index }) {
  const isYou = event.actor === "YOU";
  return (
    <div
      className="timeline-event"
      style={{ animationDelay: `${index * 0.06}s` }}
      aria-label={`${event.actor}: ${event.event} at ${event.timestamp}`}
    >
      <div className={`timeline-dot ${isYou ? "dot-you" : "dot-gh"}`} aria-hidden="true" />
      <div className="timeline-ts">{event.timestamp}</div>
      <div className={`timeline-actor ${isYou ? "actor-you" : "actor-gh"}`}>
        {event.actor}
      </div>
      <div className="timeline-event-text">{event.event}</div>
      {event.note && <div className="timeline-event-note">{event.note}</div>}
    </div>
  );
}

export default function Timeline() {
  const { state, dispatch } = useApp();
  const { timeline, referenceId } = state;

  if (!timeline) {
    return (
      <div className="screen screen-relief">
        <div className="content-column">
          <p style={{ color: "var(--relief-muted)" }}>Loading timeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="screen screen-relief screen-enter">
      <div className="content-column">
        {/* Header */}
        <div className="timeline-screen-header">
          <button
            className="back-btn"
            onClick={() => dispatch({ type: "SET_SCREEN", payload: "submission" })}
            aria-label="Back to submission"
          >
            ← Back
          </button>
          <div className="relief-eyebrow">Ref: {referenceId || timeline.reference_id}</div>
          <h1 className="relief-title">Your incident timeline</h1>
          <p className="relief-subtitle">{timeline.incident_summary}</p>
        </div>

        {/* Legend */}
        <div style={{
          display: "flex", gap: "1.5rem", flexWrap: "wrap",
          fontSize: "0.82rem", marginBottom: "1.5rem"
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--calm-accent)", display: "inline-block" }} />
            <span style={{ color: "var(--calm-accent)", fontWeight: 700 }}>YOU</span>
            <span style={{ color: "var(--relief-muted)" }}>— actions you took / opened</span>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--relief-green)", display: "inline-block" }} />
            <span style={{ color: "var(--relief-green)", fontWeight: 700 }}>GOLDEN HOUR</span>
            <span style={{ color: "var(--relief-muted)" }}>— things our prototype prepared</span>
          </span>
        </div>

        {/* Timeline list */}
        <div className="timeline-list" role="list" aria-label="Incident timeline">
          {timeline.timeline.length > 0 ? (
            timeline.timeline.map((event, i) => (
              <TimelineEvent key={i} event={event} index={i} />
            ))
          ) : (
            <p style={{ color: "var(--relief-muted)", fontSize: "0.9rem", paddingLeft: "1.25rem" }}>
              No timeline events recorded.
            </p>
          )}
        </div>

        {/* Incident reconstruction */}
        {timeline.incident_reconstruction?.length > 0 && (
          <div className="reconstruction-section" role="region" aria-label="Incident reconstruction">
            <div className="reconstruction-title">Incident reconstruction</div>
            <div className="reconstruction-chain">
              {timeline.incident_reconstruction.map((step, i) => (
                <div key={i} className="recon-step">
                  <div className="recon-event">{step}</div>
                  {i < timeline.incident_reconstruction.length - 1 && (
                    <div className="recon-arrow" aria-hidden="true">↓</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Giant Organized Takeaway Banner */}
        <div className="organized-takeaway-banner" role="region" aria-label="Workflow completion summary">
          <div className="organized-takeaway-tag">YOUR REPORT IS ORGANIZED. YOUR NEXT STEP IS OFFICIAL.</div>
          <p className="organized-takeaway-text">
            Golden Hour has finished its prototype workflow. Complete the real report through the official channel.
          </p>
        </div>

        {/* Official Next Step Payoff */}
        <div className="glass-card next-official-card">
          <div className="next-tag">NEXT STEP</div>
          <h3 className="next-title">Complete the official report</h3>
          <p className="next-desc">
            Use the information prepared by Golden Hour through the appropriate official reporting channel.
          </p>
          <div className="next-links">
            <a href="tel:1930" className="next-link-btn btn-call-official">
              📞 CALL 1930
            </a>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="next-link-btn btn-portal-official">
              🌐 CYBERCRIME.GOV.IN
            </a>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="timeline-disclaimer" role="note">
          <strong style={{ color: "#fca5a5", textTransform: "uppercase", fontSize: "0.78rem", letterSpacing: "0.06em", display: "block", marginBottom: "0.35rem" }}>
            ⚠️ Prototype simulation
          </strong>
          Golden Hour is an independent prototype. This timeline shows what the citizen and the prototype did — not what any bank, government body, police department, or 1930 system did.
        </div>

        <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
          <button
            type="button"
            className="btn-ghost"
            style={{ width: "100%" }}
            onClick={() => dispatch({ type: "RESET" })}
            aria-label="Start a new incident"
          >
            ↺ Start a new incident
          </button>
        </div>
      </div>
    </div>
  );
}
