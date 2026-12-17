export default function Header({ theme, hasGroup, canReset, onLoadDemo, onReset }) {
  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">₹</span>
        <div>
          <h1 className="brand-name">SplitEasy</h1>
          {hasGroup && <p className="group-badge">{theme}</p>}
        </div>
      </div>

      <div className="header-actions">
        <button type="button" className="btn btn--outline" onClick={onLoadDemo}>
          Load Demo
        </button>
        <button type="button" className="btn btn--ghost" onClick={onReset} disabled={!canReset}>
          Reset
        </button>
      </div>
    </header>
  );
}
