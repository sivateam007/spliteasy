import { formatINR, toPaise } from '../lib/money.js';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date);
}

export default function ExpenseList({ expenses, onDelete }) {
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
            const date = formatDate(expense.date);

            return (
              <li key={expense._id} className="expense-row">
                <div className="expense-main">
                  <p className="expense-title">{expense.description}</p>
                  <p className="expense-meta">
                    Paid by {expense.paidBy}
                    {date ? ` · ${date}` : ''}
                  </p>
                </div>
                <div className="expense-side">
                  <span className="expense-amount">{formatINR(toPaise(expense.amount))}</span>
                  <button
                    type="button"
                    className="btn btn--danger btn--small"
                    aria-label={`Delete ${expense.description}`}
                    onClick={() => onDelete(expense._id)}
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
