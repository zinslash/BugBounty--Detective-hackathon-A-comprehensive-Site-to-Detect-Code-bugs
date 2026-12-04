import { useState, useEffect, useRef } from "react";
import DiffView from "./components/DiffView";
import { reviewCode } from "./utils/reviewEngine";
import { copyText } from "./utils/patch";

const LANGUAGES = [
  "javascript","typescript","python","java","c","cpp","csharp",
  "go","rust","php","ruby","swift","kotlin","sql","bash","r",
  "dart","scala","html","css"
];

const SEV_CLASS = { critical:"crit", warning:"warn", info:"info" };
const SEV_COLOR = { critical:"#ff4d6a", warning:"#ffb83f", info:"#38bdf8" };

const SCAN_MSGS = [
  "Dusting for fingerprints...","Cross-referencing suspects...",
  "Checking alibi of variables...","Running security sweep...",
  "Profiling logic paths...","Building case file...",
  "Scanning for injection flaws...","Tracing null dereferences...",
];

const TERM_LINES = [
  {cl:"run", i:"▶", t:"Initializing scanner..."},
  {cl:"ok",  i:"✓", t:"Ruleset loaded"},
  {cl:"ok",  i:"✓", t:"Security rules active"},
  {cl:"warn",i:"⚠", t:"Patterns flagged..."},
  {cl:"err", i:"✗", t:"Critical issues found"},
  {cl:"ok",  i:"✓", t:"Report ready"},
];

export default function App() {
  const [code, setCode] = useState(
`def divide_numbers(a, b):
    result = a / b
    return result

def get_user_data(user_id):
    users = {"1": "Alice", "2": "Bob"}
    user = users[user_id]
    print(user.name)

password = "admin123"
query = "SELECT * FROM users WHERE id = " + user_id`
  );
  const [language, setLanguage] = useState("python");
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resolved, setResolved] = useState(new Set());
  const [dismissed, setDismissed] = useState(new Set());
  const [openCards, setOpenCards] = useState(new Set());
  const [activeFilters, setActiveFilters] = useState(new Set(["critical","warning","info"]));
  const [reviewed, setReviewed] = useState(false);
  const [scanMsg, setScanMsg] = useState("Initializing...");
  const [termLines, setTermLines] = useState([]);
  const [copied, setCopied] = useState(null);
  const [hotLines, setHotLines] = useState(new Set());
  const [diffMode, setDiffMode] = useState(false);
  const scanRef = useRef(null);
  const msgIdx = useRef(0);

  const lines = code.split("\n");

  useEffect(() => { animateTerm(); }, []);

  function animateTerm() {
    setTermLines([]);
    TERM_LINES.forEach((l, i) => {
      setTimeout(() => setTermLines(prev => [...prev, l]), i * 300 + 200);
    });
  }

  async function handleReview() {
    if (loading || !code.trim()) return;
    setLoading(true);
    setError(null);
    setFindings([]);
    setResolved(new Set());
    setDismissed(new Set());
    setOpenCards(new Set());
    setHotLines(new Set());
    setReviewed(false);
    animateTerm();
    msgIdx.current = 0;
    scanRef.current = setInterval(() => {
      setScanMsg(SCAN_MSGS[msgIdx.current % SCAN_MSGS.length]);
      msgIdx.current++;
    }, 600);
    try {
      const results = await reviewCode(code, language);
      const withStatus = results.map((f, i) => ({
        ...f,
        id: f.id || `finding_${i}`,
        sev: f.sev || f.severity,
        status: "open",
        createdAt: new Date().toISOString(),
      }));
      setFindings(withStatus);
      setHotLines(new Set(withStatus.map(f => f.line).filter(Boolean)));
      setReviewed(true);
    } catch (err) {
      setError(err.message);
    } finally {
      clearInterval(scanRef.current);
      setLoading(false);
    }
  }

  function handleReset() {
    setFindings([]); setResolved(new Set()); setDismissed(new Set());
    setOpenCards(new Set()); setReviewed(false); setError(null);
    setHotLines(new Set()); setDiffMode(false); animateTerm();
  }

  function toggleCard(id) {
    setOpenCards(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function markResolved(id) {
    setResolved(prev => new Set([...prev, id]));
    setHotLines(prev => {
      const n = new Set(prev);
      const f = findings.find(x => x.id === id);
      if (f?.line) n.delete(f.line);
      return n;
    });
  }

  function markDismissed(id) {
    setDismissed(prev => new Set([...prev, id]));
    setOpenCards(prev => { const n = new Set(prev); n.delete(id); return n; });
  }

  function toggleFilter(sev) {
    setActiveFilters(prev => {
      const n = new Set(prev);
      n.has(sev) ? n.delete(sev) : n.add(sev);
      return n;
    });
  }

  async function copyPatch(patch, id) {
    if (await copyText(patch)) {
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    }
  }

  const visible = findings.filter(f => !dismissed.has(f.id) && activeFilters.has(f.sev));
  const openIssues = findings.filter(f => !dismissed.has(f.id) && !resolved.has(f.id));
  const crits = findings.filter(f => f.sev === "critical" && !dismissed.has(f.id)).length;
  const warns = findings.filter(f => f.sev === "warning" && !dismissed.has(f.id)).length;

  return (
    <div style={S.app}>
      {/* HERO */}
      <div style={S.hero}>
        <div style={S.heroGrid}/>
        <div style={S.heroGlow}/>
        <div style={S.heroContent}>
          <div style={S.heroLeft}>
            <div style={S.eyebrow}>🔍 AI Code Review Detective</div>
            <div style={S.heroTitle}>Hunt the bugs.<br/><span style={{color:"#00e5c3"}}>Explain the fix.</span></div>
            <div style={S.heroSub}>Paste any code in <strong>any language</strong>. The AI detective finds every bug, security hole, and logic error — then explains it clearly.</div>
            <div style={S.tags}>
              {["20+ Languages","Security Scanning","Logic Errors","AI-Powered","Copy Patches"].map(t=>(
                <span key={t} style={S.tag}>{t}</span>
              ))}
            </div>
          </div>
          <div style={S.heroRight}>
            <div style={S.terminal}>
              <div style={S.termBar}>
                <div style={{...S.dot, background:"#ff5f57"}}/>
                <div style={{...S.dot, background:"#ffbd2e"}}/>
                <div style={{...S.dot, background:"#28ca41"}}/>
                <span style={S.termTitle}>bugbounty — scan</span>
              </div>
              <div style={S.termBody}>
                <div style={S.scanAnim}/>
                {termLines.map((l,i) => (
                  <div key={i} style={{...S.termLine, animationDelay:`${i*50}ms`}}>
                    <span style={{color: l.cl==="ok"?"#28ca41":l.cl==="err"?"#ff4d6a":l.cl==="warn"?"#ffb83f":"#38bdf8", fontSize:9, flexShrink:0}}>{l.i}</span>
                    <span style={{color: l.cl==="ok"?"#a8c0a0":l.cl==="err"?"#e08080":l.cl==="warn"?"#c0a060":"#8b9cb3", fontSize:10}}>{l.t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WORKSPACE */}
      <div style={S.workspace}>
        {/* LEFT: Editor */}
        <div style={S.leftPanel}>
          <div style={S.toolbar}>
            <span style={S.toolbarLabel}>Language</span>
            <select style={S.langSel} value={language} onChange={e=>setLanguage(e.target.value)}>
              {LANGUAGES.map(l=>(
                <option key={l} value={l}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>
              ))}
            </select>
            <button style={S.resetBtn} onClick={handleReset}>Reset</button>
            {reviewed && (
              <button
                style={{
                  ...S.resetBtn,
                  color: diffMode ? "#00e5c3" : "#64748b",
                  borderColor: diffMode ? "#00e5c388" : "#1e2d40",
                  background: diffMode ? "rgba(0,229,195,0.08)" : "transparent",
                }}
                onClick={() => setDiffMode(d => !d)}
                title="Toggle diff view"
              >
                ⟺ Diff View
              </button>
            )}
            <button
              style={{...S.reviewBtn, ...(loading?S.reviewBtnBusy:{})}}
              onClick={handleReview}
              disabled={loading || !code.trim()}
            >
              <span style={S.btnDot(loading)}/>
              {loading ? "Investigating..." : "Review Code"}
            </button>
          </div>
          {diffMode ? (
            <DiffView originalCode={code} findings={findings} />
          ) : (
            <div style={S.editorWrap}>
              <div style={S.lineCol}>
                {lines.map((_,i) => (
                  <div key={i} style={{
                    ...S.lineNum,
                    color: hotLines.has(i+1) ? "#ff4d6a" : "#2a3a4a",
                    fontWeight: hotLines.has(i+1) ? 700 : 400,
                    textShadow: hotLines.has(i+1) ? "0 0 8px #ff4d6a" : "none",
                  }}>
                    {i+1}
                  </div>
                ))}
              </div>
              <textarea
                style={S.codeArea}
                value={code}
                onChange={e => setCode(e.target.value)}
                spellCheck={false}
                placeholder="// Paste any code here — any language..."
              />
            </div>
          )}
          {error && (
            <div style={S.errorBar}>
              <div style={{fontWeight:700, marginBottom:4}}>⚠️ Review failed</div>
              <div style={{whiteSpace:"pre-wrap", fontSize:11, lineHeight:1.6}}>{error}</div>
            </div>
          )}
        </div>

        {/* RIGHT: Findings */}
        <div style={S.rightPanel}>
          <div style={S.rightHead}>
            <span style={S.rightTitle}>
              {reviewed
                ? `Found ${findings.length} issue${findings.length!==1?"s":""} — ${openIssues.length} open`
                : "Findings"}
            </span>
            {reviewed && (
              <div style={S.statRow}>
                <span style={S.statBadge("crit")}>{crits} critical</span>
                <span style={S.statBadge("warn")}>{warns} warn</span>
              </div>
            )}
          </div>

          {reviewed && (
            <div style={S.filters}>
              {["critical","warning","info"].map(sev => (
                <button
                  key={sev}
                  style={S.filterChip(sev, activeFilters.has(sev))}
                  onClick={() => toggleFilter(sev)}
                >
                  {sev.charAt(0).toUpperCase()+sev.slice(1)}
                </button>
              ))}
            </div>
          )}

          <div style={S.bugsWrap}>
            {!reviewed && !loading && (
              <div style={S.empty}>
                <div style={{fontSize:36}}>🕵️</div>
                <p style={{fontSize:12, color:"#64748b", textAlign:"center", lineHeight:1.7}}>
                  The detective is waiting.<br/>
                  Paste code and hit <strong style={{color:"#00e5c3"}}>Review Code</strong>.
                </p>
              </div>
            )}

            {loading && (
              <div style={S.empty}>
                <div style={{fontSize:36, animation:"spin 1s linear infinite"}}>🔍</div>
                <p style={{fontSize:12, color:"#00e5c3"}}>{scanMsg}</p>
              </div>
            )}

            {reviewed && visible.length === 0 && (
              <div style={S.empty}>
                <div style={{fontSize:36}}>✅</div>
                <p style={{fontSize:12, color:"#00e5c3"}}>All suspects cleared!</p>
              </div>
            )}

            {visible.map((f, i) => {
              const isOpen = openCards.has(f.id);
              const isRes = resolved.has(f.id);
              const sc = SEV_CLASS[f.sev] || "info";
              const color = SEV_COLOR[f.sev] || SEV_COLOR.info;
              return (
                <div key={f.id} style={{
                  ...S.bugCard,
                  opacity: isRes ? 0.4 : 1,
                  animationDelay: `${i*60}ms`,
                  borderLeft: `3px solid ${color}`,
                }}>
                  <div style={S.bugTop} onClick={() => toggleCard(f.id)}>
                    <div style={{...S.sevRing, background: color, boxShadow:`0 0 8px ${color}55`}}/>
                    <div style={S.bugName}>{f.title}</div>
                    {f.line && <span style={S.lineTag}>L{f.line}</span>}
                    <span style={{...S.sevLabel, color, background:`${color}18`, border:`1px solid ${color}44`}}>
                      {f.sev}
                    </span>
                    <span style={{fontSize:9, color:"#64748b", transform: isOpen?"rotate(90deg)":"none", transition:"transform 0.2s"}}>▶</span>
                  </div>

                  {isOpen && (
                    <div style={S.convo}>
                      <div style={S.msg}>
                        <div style={{...S.avatar, background:"#0a1628"}}>🕵️</div>
                        <div style={S.bubble} dangerouslySetInnerHTML={{__html:`<b>Detective found:</b><br/>${f.explanation}`}}/>
                      </div>
                      <div style={S.msg}>
                        <div style={{...S.avatar, background:"#062010"}}>💡</div>
                        <div style={{...S.bubble, ...S.fixBubble}}>
                          <strong>Suggested fix:</strong>
                          <div style={S.codeFix}>
                            <pre style={{fontSize:10, color:"#00e5c3", whiteSpace:"pre-wrap", wordBreak:"break-all"}}>{f.suggestion}</pre>
                            {f.patch && (
                              <>
                                <pre style={{fontSize:10, color:"#3fb950", whiteSpace:"pre-wrap", marginTop:6}}>{f.patch}</pre>
                                <button style={S.copyBtn} onClick={() => copyPatch(f.patch, f.id)}>
                                  {copied===f.id ? "Copied! ✓" : "Copy"}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={S.bugActs}>
                    {!isRes && (
                      <button style={{...S.actBtn, color:"#00e5c3", borderColor:"#1a3a30"}} onClick={() => markResolved(f.id)}>
                        ✓ Resolved
                      </button>
                    )}
                    {isRes && <span style={{fontSize:10, color:"#00e5c3"}}>✓ Done</span>}
                    <button style={{...S.actBtn}} onClick={() => markDismissed(f.id)}>✕ Dismiss</button>
                    <span style={{fontSize:9, color:"#334155", marginLeft:"auto"}}>{f.category}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {loading && (
            <div style={S.scanBar}>
              <div style={S.scanTrack}><div style={S.scanFill}/></div>
              <span style={{fontSize:10, color:"#00e5c3", whiteSpace:"nowrap"}}>{scanMsg}</span>
            </div>
          )}
        </div>
      </div>

      <div style={S.privacyWarning}>
        <span>⚠️</span>
        <span>
          Code is sent to Groq's API for analysis.
          Do not paste confidential or proprietary code.
        </span>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes popIn { from { opacity:0; transform:scale(0.95) translateY(6px); } to { opacity:1; transform:none; } }
        @keyframes scanBar { 0%{width:0;margin-left:0} 50%{width:50%;margin-left:0} 100%{width:0;margin-left:100%} }
        @keyframes scanMove { 0%{transform:translateX(-100%)} 100%{transform:translateX(200%)} }
        @keyframes termLine { from{opacity:0;transform:translateX(-4px)} to{opacity:1;transform:none} }
        @keyframes ringPulse { 0%,100%{transform:scale(1);opacity:0.6} 50%{transform:scale(1.8);opacity:0} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-track { background:#0a0f1a; }
        ::-webkit-scrollbar-thumb { background:#1e2d40; border-radius:2px; }
      `}</style>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────
const S = {
  app:{ display:"flex", flexDirection:"column", minHeight:"100vh", background:"#0a0f1a", color:"#e2e8f0" },
  hero:{ position:"relative", padding:"36px 32px 28px", background:"linear-gradient(135deg,#060d16 0%,#0a1628 50%,#060d16 100%)", borderBottom:"1px solid #1e2d40", overflow:"hidden" },
  heroGrid:{ position:"absolute", inset:0, backgroundImage:"linear-gradient(#1e2d4033 1px,transparent 1px),linear-gradient(90deg,#1e2d4033 1px,transparent 1px)", backgroundSize:"32px 32px" },
  heroGlow:{ position:"absolute", top:-40, right:60, width:200, height:200, borderRadius:"50%", background:"radial-gradient(circle,rgba(0,229,195,0.12) 0%,transparent 70%)", pointerEvents:"none" },
  heroContent:{ position:"relative", zIndex:1, display:"flex", alignItems:"center", gap:24, flexWrap:"wrap" },
  heroLeft:{ flex:1, minWidth:280 },
  eyebrow:{ fontSize:10, fontWeight:600, letterSpacing:2, color:"#00e5c3", textTransform:"uppercase", marginBottom:10 },
  heroTitle:{ fontSize:28, fontWeight:700, lineHeight:1.2, color:"#fff", marginBottom:10 },
  heroSub:{ fontSize:13, color:"#64748b", lineHeight:1.6, marginBottom:16, maxWidth:360 },
  tags:{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:12 },
  tag:{ fontSize:10, padding:"3px 10px", borderRadius:20, border:"1px solid #1e2d40", color:"#64748b", background:"rgba(255,255,255,0.03)" },
  heroRight:{ width:220, flexShrink:0 },
  terminal:{ background:"#040810", border:"1px solid #1e2d40", borderRadius:10, overflow:"hidden" },
  termBar:{ display:"flex", alignItems:"center", gap:5, padding:"7px 10px", background:"#0a0f1a", borderBottom:"1px solid #1e2d40" },
  dot:{ width:8, height:8, borderRadius:"50%", flexShrink:0 },
  termTitle:{ fontSize:10, color:"#64748b", marginLeft:4 },
  termBody:{ padding:10, minHeight:80 },
  scanAnim:{ height:2, background:"linear-gradient(90deg,transparent,#00e5c3,transparent)", marginBottom:6, animation:"scanMove 1.5s ease-in-out infinite" },
  termLine:{ display:"flex", alignItems:"center", gap:6, marginBottom:2, animation:"termLine 0.3s ease forwards", opacity:0 },
  workspace:{ display:"flex", flex:1, minHeight:"60vh" },
  leftPanel:{ width:"52%", borderRight:"1px solid #1e2d40", display:"flex", flexDirection:"column" },
  toolbar:{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", background:"#0f1724", borderBottom:"1px solid #1e2d40", flexWrap:"wrap" },
  toolbarLabel:{ fontSize:10, color:"#64748b", textTransform:"uppercase", letterSpacing:1 },
  langSel:{ background:"#151e2e", color:"#e2e8f0", border:"1px solid #1e2d40", borderRadius:6, fontSize:11, padding:"4px 8px", cursor:"pointer" },
  resetBtn:{ background:"transparent", color:"#64748b", border:"1px solid #1e2d40", borderRadius:6, fontSize:10, padding:"5px 10px", cursor:"pointer" },
  reviewBtn:{ display:"flex", alignItems:"center", gap:6, background:"#00e5c3", color:"#000", border:"none", borderRadius:7, fontSize:11, fontWeight:700, padding:"7px 14px", cursor:"pointer", marginLeft:"auto", transition:"all 0.2s" },
  reviewBtnBusy:{ background:"#1e3a3a", color:"#00e5c3", cursor:"not-allowed" },
  btnDot:(loading) => ({ width:6, height:6, borderRadius:"50%", background:"currentColor", animation: loading?"blink 1s infinite":"none" }),
  editorWrap:{ flex:1, display:"flex", overflow:"hidden" },
  lineCol:{ width:36, background:"#080e18", borderRight:"1px solid #1e2d40", padding:"12px 0", overflowY:"hidden", flexShrink:0 },
  lineNum:{ height:19, fontSize:10, fontFamily:"monospace", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s" },
  codeArea:{ flex:1, resize:"none", border:"none", outline:"none", background:"#070c16", color:"#a8c5da", fontFamily:"monospace", fontSize:11, lineHeight:"19px", padding:12 },
  errorBar:{ background:"#3d1f1f", color:"#f97583", padding:"10px 14px", fontSize:12, borderTop:"1px solid #f9758340" },
  rightPanel:{ width:"48%", display:"flex", flexDirection:"column", background:"#0a0f1a" },
  rightHead:{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", background:"#0f1724", borderBottom:"1px solid #1e2d40" },
  rightTitle:{ fontSize:12, fontWeight:600, color:"#e2e8f0", flex:1 },
  statRow:{ display:"flex", gap:6 },
  statBadge:(t) => ({ fontSize:10, padding:"2px 7px", borderRadius:12, fontWeight:600, ...(t==="crit" ? {background:"#2d0a0f",color:"#ff4d6a",border:"1px solid #5c1a22"} : {background:"#2d1e00",color:"#ffb83f",border:"1px solid #5c3c00"}) }),
  filters:{ display:"flex", gap:5, padding:"7px 12px", borderBottom:"1px solid #1e2d40", flexWrap:"wrap", background:"#080e18" },
  filterChip:(sev,on) => {
    const cols = { critical:["#2d0a0f","#ff4d6a","#5c1a22"], warning:["#2d1e00","#ffb83f","#5c3c00"], info:["#001a2d","#38bdf8","#003d66"] };
    const [bg,fg,bc] = cols[sev]||cols.info;
    return { fontSize:10, padding:"3px 9px", borderRadius:20, border:`1px solid ${on?bc:"#1e2d40"}`, cursor:"pointer", fontWeight:500, background:on?bg:"transparent", color:on?fg:"#64748b", transition:"all 0.15s" };
  },
  bugsWrap:{ flex:1, overflowY:"auto", padding:8 },
  empty:{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", gap:14, opacity:0.7 },
  bugCard:{ background:"#111827", border:"1px solid #1e2d40", borderRadius:10, marginBottom:8, overflow:"hidden", animation:"popIn 0.35s cubic-bezier(.34,1.56,.64,1) forwards", opacity:0, transition:"border-color 0.2s" },
  bugTop:{ display:"flex", alignItems:"center", gap:8, padding:"9px 12px", cursor:"pointer", userSelect:"none" },
  sevRing:{ width:10, height:10, borderRadius:"50%", flexShrink:0 },
  bugName:{ fontSize:12, fontWeight:600, color:"#e2e8f0", flex:1 },
  lineTag:{ fontSize:9, fontFamily:"monospace", background:"#0a1628", color:"#00e5c3", border:"1px solid #1a3040", padding:"1px 6px", borderRadius:4 },
  sevLabel:{ fontSize:9, fontWeight:700, padding:"2px 7px", borderRadius:12, textTransform:"uppercase" },
  convo:{ padding:"0 10px 10px" },
  msg:{ display:"flex", gap:8, marginBottom:7 },
  avatar:{ width:26, height:26, borderRadius:"50%", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, border:"1px solid #1e2d40" },
  bubble:{ background:"#0a1628", border:"1px solid #1e2d40", borderRadius:"8px 8px 8px 2px", padding:"8px 10px", fontSize:11, color:"#8ba0b8", lineHeight:1.65, flex:1 },
  fixBubble:{ background:"#051a0e", borderColor:"#1a3a20", borderRadius:"8px 8px 2px 8px" },
  codeFix:{ background:"#020a04", border:"1px solid #1a3020", borderRadius:5, padding:"7px 9px", marginTop:6, position:"relative" },
  copyBtn:{ position:"absolute", top:5, right:6, background:"#0a2010", border:"1px solid #1a3020", color:"#00e5c3", fontSize:9, padding:"2px 6px", borderRadius:4, cursor:"pointer" },
  bugActs:{ display:"flex", gap:5, padding:"0 10px 9px", alignItems:"center" },
  actBtn:{ fontSize:10, padding:"4px 10px", borderRadius:6, background:"transparent", border:"1px solid #1e2d40", color:"#64748b", cursor:"pointer", transition:"all 0.15s" },
  scanBar:{ display:"flex", alignItems:"center", gap:10, padding:"9px 14px", background:"#050c16", borderTop:"1px solid #1e2d40" },
  scanTrack:{ flex:1, height:2, background:"#1e2d40", borderRadius:2, overflow:"hidden" },
  scanFill:{ height:"100%", background:"#00e5c3", borderRadius:2, animation:"scanBar 1.2s ease-in-out infinite" },

  privacyWarning:{
    display:"flex",
    alignItems:"center",
    justifyContent:"center",
    gap:10,
    padding:"14px 20px",
    background:"#0a0f1a",
    borderTop:"1px solid #1e2d40",
    color:"#ffb83f",
    fontSize:12,
    textAlign:"center",
    lineHeight:1.6,
    marginTop:"auto",
    flexShrink:0
  },
};