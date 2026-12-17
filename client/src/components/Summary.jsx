import { formatINR } from '../lib/money.js';

export default function Summary({ totalPaise, equalSharePaise, memberCount, expenseCount }) {
  const expenseLabel = `${expenseCount} ${expenseCount === 1 ? 'expense' : 'expenses'}`;

  let shareNote = 'No people yet';
  if (memberCount === 1) {
    shareNote = 'Add one more person';
  } else if (memberCount > 1) {
    shareNote = `Split across ${memberCount} people`;
  }

  return (
    <section className="card" aria-labelledby="summary-title">
      <div className="card-head">
        <h2 className="card-title" id="summary-title">Summary</h2>
      </div>

      <div className="kpi-grid">
        <div className="kpi kpi--primary">
          <p className="kpi-label">Total Spent</p>
          <p className="kpi-value">{formatINR(totalPaise)}</p>
          <p className="kpi-note">{expenseLabel}</p>
        </div>
        <div className="kpi">
          <p className="kpi-label">Equal Share / Person</p>
          <p className="kpi-value">{formatINR(equalSharePaise)}</p>
          <p className="kpi-note">{shareNote}</p>
        </div>
      </div>
    </section>
  );
}
