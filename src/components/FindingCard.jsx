const SEVERITY_CONFIG = {
  critical: { color: "#ff4444", icon: "🔴", label: "Critical" },
  warning:  { color: "#ffaa00", icon: "🟡", label: "Warning" },
  info:     { color: "#4488ff", icon: "🔵", label: "Info" },
};

const CATEGORY_ICONS = {
  bug: "🐛", security: "🔒", performance: "⚡",
  style: "✨", logic: "🧠",
};

export default function FindingCard({ finding, onDismiss, onResolve }) {
  const sev = SEVERITY_CONFIG[finding.severity] || SEVERITY_CONFIG.info;

  const copyPatch = () => {
    if (finding.patch) {
      navigator.clipboard.writeText(finding.patch);
      alert("Patch copied to clipboard!");
    }
  };

  return (
    <div
      className={`finding-card ${finding.status}`}
      style={{ borderLeft: `4px solid ${sev.color}` }}
    >
      <div className="finding-header">
        <div className="finding-title">
          <span>{sev.icon}</span>
          <span>{CATEGORY_ICONS[finding.category] || "📌"}</span>
          <strong>{finding.title}</strong>
          {finding.line && (
            <span className="line-badge">Line {finding.line}</span>
          )}
        </div>
        <div className="finding-actions">
          <span className="severity-label" style={{ color: sev.color }}>
            {sev.label}
          </span>
          {finding.status !== "resolved" && (
            <button className="resolve-btn" onClick={() => onResolve(finding.id)}>
              ✅ Resolve
            </button>
          )}
          {finding.status !== "dismissed" && finding.status !== "resolved" && (
            <button className="dismiss-btn" onClick={() => onDismiss(finding.id)}>
              ✖ Dismiss
            </button>
          )}
        </div>
      </div>

      <p className="finding-explanation">{finding.explanation}</p>

      <div className="finding-suggestion">
        <span>💡 Fix:</span>
        <p>{finding.suggestion}</p>
      </div>

      {finding.patch && finding.patch.trim() !== "" && (
        <div className="finding-patch">
          <div className="patch-header">
            <span>🔧 Suggested Patch:</span>
            <button className="copy-btn" onClick={copyPatch}>📋 Copy</button>
          </div>
          <code>{finding.patch}</code>
        </div>
      )}

      {finding.status === "resolved" && (
        <div className="resolved-badge">✅ Marked as Resolved</div>
      )}
      {finding.status === "dismissed" && (
        <div className="dismissed-badge">✖ Dismissed</div>
      )}
    </div>
  );
}