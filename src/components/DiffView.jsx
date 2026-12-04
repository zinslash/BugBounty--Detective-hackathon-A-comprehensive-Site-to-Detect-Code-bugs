import { useMemo, useState } from "react";
import { buildPatchedCode, buildUnifiedDiff, copyText } from "../utils/patch";

// ── DiffView ────────────────────────────────────────────────────────────────
// Shows original code vs patched code side-by-side, with per-line highlighting.
// Receives: originalCode (string), findings (array with .line + .patch + .title)
// No existing App state or logic is modified.

export default function DiffView({ originalCode, findings }) {
  const { originalLines, patchedLines, diffMap } = useMemo(() => {
    const oLines = originalCode.split("\n");
    const pLines = [...oLines];

    // Build a map of { lineIndex → { patch, title, sev } }
    const map = {};
    findings.forEach(f => {
      if (f.patch && f.line) {
        const idx = f.line - 1;
        if (idx >= 0 && idx < pLines.length) {
          pLines[idx] = f.patch;
          map[idx] = { patch: f.patch, title: f.title, sev: f.sev || f.severity };
        }
      }
    });

    return { originalLines: oLines, patchedLines: pLines, diffMap: map };
  }, [originalCode, findings]);

  const [copied, setCopied] = useState(null); // "diff" | "code" | null

  async function handleCopy(kind) {
    const text =
      kind === "diff"
        ? buildUnifiedDiff(originalCode, findings)
        : buildPatchedCode(originalCode, findings);
    if (await copyText(text)) {
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    }
  }

  const sevColor = { critical: "#ff4d6a", warning: "#ffb83f", info: "#38bdf8" };

  const hasAnyPatch = Object.keys(diffMap).length > 0;

  return (
    <div style={D.wrap}>
      {/* Header row */}
      <div style={D.headerRow}>
        <div style={D.colHead}>
          <span style={D.colBadge("#ff4d6a")}>− Original</span>
        </div>
        <div style={D.colHead}>
          <span style={D.colBadge("#00e5c3")}>+ Patched</span>
          {hasAnyPatch && (
            <span style={D.patchCount}>
              {Object.keys(diffMap).length} line{Object.keys(diffMap).length !== 1 ? "s" : ""} fixed
            </span>
          )}
          {hasAnyPatch && (
            <div style={D.copyGroup}>
              <button
                style={D.copyBtn(copied === "diff")}
                onClick={() => handleCopy("diff")}
                title="Copy as a unified diff (works with git apply)"
              >
                {copied === "diff" ? "Copied ✓" : "📋 Copy patch"}
              </button>
              <button
                style={D.copyBtn(copied === "code")}
                onClick={() => handleCopy("code")}
                title="Copy the full code with all fixes applied"
              >
                {copied === "code" ? "Copied ✓" : "📋 Copy patched code"}
              </button>
            </div>
          )}
        </div>
      </div>

      {!hasAnyPatch && (
        <div style={D.noPatches}>
          <span style={{ fontSize: 24 }}>🔍</span>
          <span style={{ fontSize: 11, color: "#64748b" }}>
            No line-level patches available yet. Run a review first, or patches will appear here once findings include specific line fixes.
          </span>
        </div>
      )}

      {/* Side-by-side lines */}
      {hasAnyPatch && (
        <div style={D.codeGrid}>
          {/* LEFT — original */}
          <div style={D.col}>
            {originalLines.map((line, i) => {
              const changed = !!diffMap[i];
              return (
                <div
                  key={i}
                  style={{
                    ...D.lineRow,
                    background: changed ? "rgba(255,77,106,0.10)" : "transparent",
                    borderLeft: changed ? "3px solid #ff4d6a" : "3px solid transparent",
                  }}
                  title={changed ? diffMap[i].title : ""}
                >
                  <span style={D.lineNo(changed ? "#ff4d6a" : "#2a3a4a")}>{i + 1}</span>
                  <span style={{ ...D.lineText, color: changed ? "#ff9fb0" : "#7a95b0" }}>
                    {line || " "}
                  </span>
                  {changed && (
                    <span
                      style={{
                        ...D.sevPip,
                        background: sevColor[diffMap[i].sev] || "#38bdf8",
                        boxShadow: `0 0 6px ${sevColor[diffMap[i].sev] || "#38bdf8"}99`,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Divider */}
          <div style={D.divider} />

          {/* RIGHT — patched */}
          <div style={D.col}>
            {patchedLines.map((line, i) => {
              const changed = !!diffMap[i];
              return (
                <div
                  key={i}
                  style={{
                    ...D.lineRow,
                    background: changed ? "rgba(0,229,195,0.08)" : "transparent",
                    borderLeft: changed ? "3px solid #00e5c3" : "3px solid transparent",
                  }}
                >
                  <span style={D.lineNo(changed ? "#00e5c3" : "#2a3a4a")}>{i + 1}</span>
                  <span style={{ ...D.lineText, color: changed ? "#00e5c3" : "#7a95b0" }}>
                    {line || " "}
                  </span>
                  {changed && (
                    <span
                      style={{
                        fontSize: 8,
                        color: "#00e5c3",
                        background: "rgba(0,229,195,0.12)",
                        border: "1px solid rgba(0,229,195,0.3)",
                        borderRadius: 3,
                        padding: "0 4px",
                        marginLeft: 4,
                        flexShrink: 0,
                        fontFamily: "monospace",
                        whiteSpace: "nowrap",
                      }}
                    >
                      fixed
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── DiffView styles ──────────────────────────────────────────────────────────
const D = {
  wrap: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    overflow: "hidden",
    background: "#070c16",
  },
  headerRow: {
    display: "flex",
    borderBottom: "1px solid #1e2d40",
    background: "#0a0f1a",
    flexShrink: 0,
  },
  colHead: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "7px 12px",
    borderRight: "1px solid #1e2d40",
  },
  colBadge: (color) => ({
    fontSize: 10,
    fontWeight: 700,
    color,
    background: `${color}18`,
    border: `1px solid ${color}44`,
    borderRadius: 4,
    padding: "2px 7px",
    letterSpacing: 0.5,
  }),
  patchCount: {
    fontSize: 9,
    color: "#64748b",
    background: "#111827",
    border: "1px solid #1e2d40",
    borderRadius: 10,
    padding: "1px 7px",
  },
  copyGroup: {
    display: "flex",
    gap: 6,
    marginLeft: "auto",
  },
  copyBtn: (done) => ({
    fontSize: 10,
    fontFamily: "monospace",
    color: "#00e5c3",
    background: done ? "rgba(0,229,195,0.18)" : "rgba(0,229,195,0.06)",
    border: "1px solid rgba(0,229,195,0.35)",
    borderRadius: 4,
    padding: "2px 8px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  }),
  noPatches: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    flex: 1,
    padding: 32,
    textAlign: "center",
  },
  codeGrid: {
    display: "flex",
    flex: 1,
    overflowY: "auto",
    overflowX: "hidden",
  },
  col: {
    flex: 1,
    overflowX: "auto",
  },
  divider: {
    width: 1,
    background: "#1e2d40",
    flexShrink: 0,
  },
  lineRow: {
    display: "flex",
    alignItems: "center",
    minHeight: 19,
    paddingRight: 8,
    transition: "background 0.15s",
  },
  lineNo: (color) => ({
    width: 32,
    textAlign: "right",
    paddingRight: 8,
    fontSize: 10,
    fontFamily: "monospace",
    color,
    flexShrink: 0,
    userSelect: "none",
    transition: "color 0.15s",
  }),
  lineText: {
    fontFamily: "monospace",
    fontSize: 11,
    lineHeight: "19px",
    whiteSpace: "pre",
    flex: 1,
  },
  sevPip: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    flexShrink: 0,
    marginLeft: 4,
  },
};