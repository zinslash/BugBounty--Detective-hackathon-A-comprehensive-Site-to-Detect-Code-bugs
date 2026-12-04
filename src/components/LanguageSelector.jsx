const LANGUAGES = [
  "javascript", "typescript", "python", "java", "c", "cpp",
  "csharp", "go", "rust", "php", "ruby", "swift", "kotlin",
  "sql", "html", "css", "bash", "r", "dart", "scala"
];

export default function LanguageSelector({ value, onChange }) {
  return (
    <div className="lang-selector">
      <label>Language</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {LANGUAGES.map((lang) => (
          <option key={lang} value={lang}>
            {lang.charAt(0).toUpperCase() + lang.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}