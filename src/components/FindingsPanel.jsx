import FindingCard from "./FindingCard";

export default function FindingsPanel({ findings, loading, onDismiss, onResolve }) {
  const active    = findings.filter((f) => f.status === "open");
  const resolved  = findings.filter((f) => f.status === "resolved");
  const dismissed = findings.filter((f) => f.status === "dismissed");

  if (loading) {
    return (
      <div className="findings-panel loading">
        <div className="spinner"></div>
        <p>Detective is hunting bugs...</p>
      </div>
    );
  }

  if (findings.length === 0) {
    return (
      <div className="findings-panel empty">
        <span>🔍</span>
        <p>Paste code and click <strong>Review Code</strong> to find bugs</p>
      </div>
    );
  }

  return (
    <div className="findings-panel">
      <div className="findings-summary">
        <span className="badge critical">{findings.filter(f=>f.severity==="critical").length} Critical</span>
        <span className="badge warning">{findings.filter(f=>f.severity==="warning").length} Warning</span>
        <span className="badge info">{findings.filter(f=>f.severity==="info").length} Info</span>
        <span className="badge resolved">{resolved.length} Resolved</span>
      </div>

      {active.length > 0 && (
        <section>
          <h3>🚨 Open Issues ({active.length})</h3>
          {active.map((f) => (
            <FindingCard key={f.id} finding={f} onDismiss={onDismiss} onResolve={onResolve} />
          ))}
        </section>
      )}

      {resolved.length > 0 && (
        <section>
          <h3>✅ Resolved ({resolved.length})</h3>
          {resolved.map((f) => (
            <FindingCard key={f.id} finding={f} onDismiss={onDismiss} onResolve={onResolve} />
          ))}
        </section>
      )}

      {dismissed.length > 0 && (
        <section>
          <h3>✖ Dismissed ({dismissed.length})</h3>
          {dismissed.map((f) => (
            <FindingCard key={f.id} finding={f} onDismiss={onDismiss} onResolve={onResolve} />
          ))}
        </section>
      )}
    </div>
  );
}