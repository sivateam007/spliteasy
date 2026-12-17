import { useState } from 'react';
import MemberBar from './MemberBar.jsx';
import {
  MAX_MEMBERS,
  MAX_NAME_LENGTH,
  MIN_MEMBERS,
  THEMES,
  isDuplicateName,
  normalizeName,
} from '../lib/group.js';

export default function GroupSetup({
  theme,
  members,
  onThemeChange,
  onAddMember,
}) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const atLimit = members.length >= MAX_MEMBERS;
  const canAdd = !atLimit;

  let hint = '';
  if (atLimit) {
    hint = `${MAX_MEMBERS} people is the limit.`;
  } else if (members.length < MIN_MEMBERS) {
    hint = `Add at least ${MIN_MEMBERS} people to start adding expenses.`;
  }

  function handleAdd(event) {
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
    if (isDuplicateName(members, clean)) {
      setError(`${clean} is already in the group.`);
      return;
    }

    onAddMember(clean);
    setName('');
    setError('');
  }

  return (
    <section className="card" aria-labelledby="group-setup-title">
      <div className="card-head">
        <h2 className="card-title" id="group-setup-title">Group Setup</h2>
        <p className="card-note">
          {members.length} of {MAX_MEMBERS} people
        </p>
      </div>

      <div className="field">
        <label htmlFor="group-theme">Theme</label>
        <select
          id="group-theme"
          className="select"
          value={theme}
          onChange={(event) => onThemeChange(event.target.value)}
        >
          {THEMES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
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
              Add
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

      <MemberBar members={members} />
    </section>
  );
}
