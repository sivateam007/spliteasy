import { useState } from 'react';
import Field from './Field.jsx';
import { MIN_MEMBERS } from '../lib/group.js';
import { MAX_AMOUNT_PAISE, formatINR, parseAmountPaise } from '../lib/money.js';

export default function ExpenseForm({ people, onAddExpense }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const locked = people.length < MIN_MEMBERS;
  const payer = people.find((person) => person._id === paidBy) ?? people[0];

  function clearError(key) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving || locked) {
      return;
    }

    const nextErrors = {};
    const cleanDescription = description.trim();
    const amountPaise = parseAmountPaise(amount);

    if (!cleanDescription) {
      nextErrors.description = 'Description is required.';
    } else if (cleanDescription.length > 80) {
      nextErrors.description = 'Keep the description to 80 characters or less.';
    }
    if (amountPaise === null) {
      nextErrors.amount = 'Enter an amount like 250 or 99.50.';
    } else if (amountPaise === 0) {
      nextErrors.amount = 'Enter an amount greater than 0.';
    } else if (amountPaise > MAX_AMOUNT_PAISE) {
      nextErrors.amount = `Keep the amount at ${formatINR(MAX_AMOUNT_PAISE)} or less.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      await onAddExpense({
        description: cleanDescription,
        amount: amountPaise / 100,
        paidBy: payer.name,
      });
      setDescription('');
      setAmount('');
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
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
        <fieldset className="form-fields" disabled={locked || saving}>
          <div className="field-row">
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
          </div>

          <Field id="expense-payer" label="Who paid">
            <select
              id="expense-payer"
              className="select"
              value={payer?._id ?? ''}
              onChange={(event) => setPaidBy(event.target.value)}
            >
              {people.map((person) => (
                <option key={person._id} value={person._id}>
                  {person.name}
                </option>
              ))}
            </select>
          </Field>

          <p className="field-hint split-hint">Every expense is split equally between all people.</p>

          {formError && (
            <p className="field-error form-error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="btn btn--primary btn--block" disabled={saving}>
            {saving ? 'Adding…' : 'Add Expense'}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
