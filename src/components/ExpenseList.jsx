import { formatINR } from '../lib/money.js';

export default function ExpenseList({ expenses, members, onDelete }) {
  const nameById = new Map(members.map((member) => [member.id, member.name]));

  return (
    <section className="card" aria-labelledby="expense-list-title">
      <div className="card-head">
        <h2 className="card-title" id="expense-list-title">Expense History</h2>
        {expenses.length > 0 && (
          <p className="card-note">
            {expenses.length} {expenses.length === 1 ? 'entry' : 'entries'}
          </p>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">No expenses yet</p>
          <p>Add your first shared expense to get started.</p>
        </div>
      ) : (
        <ul className="expense-list">
          {expenses.map((expense) => {
            const sharerNames = expense.sharedBy
              .map((id) => nameById.get(id))
              .filter(Boolean)
              .join(', ');

            return (
              <li key={expense.id} className="expense-row">
                <div className="expense-main">
                  <p className="expense-title">{expense.description}</p>
                  <p className="expense-meta">
                    Paid by {nameById.get(expense.paidBy) ?? 'Unknown'} · Split with: {sharerNames}
                  </p>
                </div>
                <div className="expense-side">
                  <span className="expense-amount">{formatINR(expense.amountPaise)}</span>
                  <button
                    type="button"
                    className="btn btn--danger btn--small"
                    aria-label={`Delete ${expense.description}`}
                    onClick={() => onDelete(expense.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
