import { useState } from 'react';
import MemberBar from './MemberBar.jsx';
import {
  MAX_MEMBERS,
  MAX_NAME_LENGTH,
  MIN_MEMBERS,
  isDuplicateName,
  normalizeName,
} from '../lib/group.js';

export default function GroupSetup({
  people,
  onAddPerson,
  onRemovePerson,
}) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const atLimit = people.length >= MAX_MEMBERS;
  const canAdd = !atLimit && !saving;

  let hint = '';
  if (atLimit) {
    hint = `${MAX_MEMBERS} people is the limit.`;
  } else if (people.length < MIN_MEMBERS) {
    hint = `Add at least ${MIN_MEMBERS} people to start adding expenses.`;
  }

  async function handleAdd(event) {
    event.preventDefault();
    if (!canAdd) {
      return;
    }

    const clean = normalizeName(name);
    if (!clean) {
      setError('Enter a name.');
      return;
    }
    if (clean.length > MAX_NAME_LENGTH) {
      setError(`Keep names to ${MAX_NAME_LENGTH} characters or less.`);
      return;
    }
    if (isDuplicateName(people, clean)) {
      setError(`${clean} is already in the group.`);
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onAddPerson(clean);
      setName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" aria-labelledby="group-setup-title">
      <div className="card-head">
        <h2 className="card-title" id="group-setup-title">Group Setup</h2>
        <p className="card-note">
          {people.length} of {MAX_MEMBERS} people
        </p>
      </div>

      <form onSubmit={handleAdd} noValidate>
        <div className="field">
          <label htmlFor="member-name">Add a person</label>
          <div className="add-member">
            <input
              id="member-name"
              className="input"
              type="text"
              value={name}
              placeholder="Name"
              autoComplete="off"
              disabled={!canAdd}
              aria-invalid={error ? true : undefined}
              onChange={(event) => {
                setName(event.target.value);
                if (error) {
                  setError('');
                }
              }}
            />
            <button type="submit" className="btn btn--primary" disabled={!canAdd}>
              {saving ? 'Adding…' : 'Add'}
            </button>
          </div>
          {error ? (
            <p className="field-error" role="alert">
              {error}
            </p>
          ) : (
            hint && <p className="field-hint">{hint}</p>
          )}
        </div>
      </form>

      <MemberBar people={people} onRemove={onRemovePerson} />
    </section>
  );
}
