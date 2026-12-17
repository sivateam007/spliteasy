export default function Header({ peopleCount }) {
  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">₹</span>
        <div>
          <h1 className="brand-name">SplitEasy</h1>
          {peopleCount > 0 && (
            <p className="group-badge">
              {peopleCount} {peopleCount === 1 ? 'person' : 'people'}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
