export default function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <span className="logo">🐛</span>
        <div>
          <h1>BugBounty</h1>
          <p>The Code Review Detective</p>
        </div>
      </div>
      <div className="header-badge">
        Hunt the bugs. Explain the fix.
      </div>
    </header>
  );
}