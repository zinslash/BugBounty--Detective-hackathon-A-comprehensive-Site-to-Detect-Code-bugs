export default function CodeEditor({ code, onChange }) {
  return (
    <div className="code-editor-wrapper">
      <div className="editor-header">
        <span>📋 Paste your code snippet</span>
        <button className="clear-btn" onClick={() => onChange("")}>Clear</button>
      </div>
      <div className="line-numbers-wrapper">
        <div className="line-numbers">
          {(code || " ").split("\n").map((_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <textarea
          className="code-textarea"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`// Paste any code here...\nfunction example() {\n  let x = null;\n  return x.value; // bug!\n}`}
          spellCheck={false}
        />
      </div>
    </div>
  );
}