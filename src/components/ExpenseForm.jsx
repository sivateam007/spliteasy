import { useState } from 'react';
import Field from './Field.jsx';
import { MIN_MEMBERS } from '../lib/group.js';
import { MAX_AMOUNT_PAISE, formatINR, parseAmountPaise } from '../lib/money.js';

export default function ExpenseForm({ members, onAddExpense }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [excluded, setExcluded] = useState([]);
  const [errors, setErrors] = useState({});

  const locked = members.length < MIN_MEMBERS;
  const payerId = members.some((member) => member.id === paidBy) ? paidBy : (members[0]?.id ?? '');
  const sharers = members.filter((member) => !excluded.includes(member.id));

  function clearError(key) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  function toggleSharer(id) {
    setExcluded((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
    clearError('sharers');
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    const cleanDescription = description.trim();
    const amountPaise = parseAmountPaise(amount);

    if (!cleanDescription) {
      nextErrors.description = 'Description is required.';
    }
    if (amountPaise === null) {
      nextErrors.amount = 'Enter an amount like 250 or 99.50.';
    } else if (amountPaise === 0) {
      nextErrors.amount = 'Enter an amount greater than 0.';
    } else if (amountPaise > MAX_AMOUNT_PAISE) {
      nextErrors.amount = `Keep the amount at ${formatINR(MAX_AMOUNT_PAISE)} or less.`;
    }
    if (sharers.length === 0) {
      nextErrors.sharers = 'Choose at least one person to split with.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onAddExpense({
      description: cleanDescription,
      amountPaise,
      paidBy: payerId,
      sharedBy: sharers.map((member) => member.id),
    });
    setDescription('');
    setAmount('');
    setErrors({});
  }

  return (
    <section className="card" aria-labelledby="expense-form-title">
      <div className="card-head">
        <h2 className="card-title" id="expense-form-title">Add Expense</h2>
      </div>

      {locked && (
        <p className="field-hint form-locked-hint">
          Add at least {MIN_MEMBERS} people in Group Setup before adding an expense.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <fieldset className="form-fields" disabled={locked}>
          <Field id="expense-description" label="Description" error={errors.description}>
            <input
              id="expense-description"
              className="input"
              type="text"
              value={description}
              placeholder="Dinner"
              autoComplete="off"
              onChange={(event) => {
                setDescription(event.target.value);
                clearError('description');
              }}
            />
          </Field>

          <Field id="expense-amount" label="Amount" error={errors.amount}>
            <div className="amount-input">
              <span aria-hidden="true">₹</span>
              <input
                id="expense-amount"
                type="text"
                inputMode="decimal"
                value={amount}
                placeholder="0"
                autoComplete="off"
                onChange={(event) => {
                  setAmount(event.target.value);
                  clearError('amount');
                }}
              />
            </div>
          </Field>

          <Field id="expense-payer" label="Who paid">
            <select
              id="expense-payer"
              className="select"
              value={payerId}
              onChange={(event) => setPaidBy(event.target.value)}
            >
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="field">
            <span className="field-label" id="sharers-label">
              Split between
            </span>
            <div className="chips" role="group" aria-labelledby="sharers-label">
              {members.map((member) => (
                <label key={member.id} className="chip">
                  <input
                    type="checkbox"
                    checked={!excluded.includes(member.id)}
                    onChange={() => toggleSharer(member.id)}
                  />
                  {member.name}
                </label>
              ))}
            </div>
            {errors.sharers && (
              <p className="field-error" role="alert">
                {errors.sharers}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--block">
            Add Expense
          </button>
        </fieldset>
      </form>
    </section>
  );
}
