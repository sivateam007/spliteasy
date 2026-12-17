import { avatarTone, initialsOf } from '../lib/group.js';
import { formatINR } from '../lib/money.js';

function statusOf(balancePaise) {
  if (balancePaise > 0) {
    return { label: `Owed ${formatINR(balancePaise)}`, tone: 'owed' };
  }
  if (balancePaise < 0) {
    return { label: `Owes ${formatINR(-balancePaise)}`, tone: 'owes' };
  }
  return { label: 'Settled', tone: 'settled' };
}

export default function Balances({ balances }) {
  if (balances.length === 0) {
    return <p className="field-hint">Add people in Group Setup to see balances.</p>;
  }

  return (
    <ul className="balance-list">
      {balances.map(({ member, paidPaise, balancePaise }) => {
        const status = statusOf(balancePaise);
        return (
          <li key={member._id} className="balance-row">
            <span className={`avatar ${avatarTone(member.name)}`} aria-hidden="true">
              {initialsOf(member.name)}
            </span>
            <div className="balance-main">
              <p className="balance-name">{member.name}</p>
              <p className="balance-paid">Paid {formatINR(paidPaise)}</p>
            </div>
            <span className={`pill pill--${status.tone}`}>{status.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
