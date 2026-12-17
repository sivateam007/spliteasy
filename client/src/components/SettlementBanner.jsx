import { formatINR } from '../lib/money.js';

export default function SettlementBanner({ settlements }) {
  if (settlements.length === 0) {
    return (
      <div className="settlement settlement--done">
        <p className="settlement-line">Everyone is settled up.</p>
      </div>
    );
  }

  return (
    <div className="settlement">
      <h3 className="settlement-title">Suggested Settlement</h3>
      <ul className="settlement-list">
        {settlements.map(({ fromName, toName, amountPaise }, index) => (
          <li key={`${fromName}-${toName}-${index}`} className="settlement-line">
            <span>
              {fromName} pays {toName}
            </span>
            <span className="amount">{formatINR(amountPaise)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
