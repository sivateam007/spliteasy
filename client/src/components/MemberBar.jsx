import { avatarTone, initialsOf } from '../lib/group.js';

export default function MemberBar({ people, onRemove }) {
  if (people.length === 0) {
    return <p className="member-empty">No one added yet.</p>;
  }

  return (
    <ul className="member-bar" aria-label="People">
      {people.map((person) => (
        <li key={person._id} className="member-pill">
          <span className={`avatar ${avatarTone(person.name)}`} aria-hidden="true">
            {initialsOf(person.name)}
          </span>
          <span className="member-name">{person.name}</span>
          <button
            type="button"
            className="member-remove"
            aria-label={`Remove ${person.name}`}
            onClick={() => onRemove(person)}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
