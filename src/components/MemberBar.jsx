import { avatarTone, initialsOf } from '../lib/group.js';

export default function MemberBar({ members }) {
  if (members.length === 0) {
    return <p className="member-empty">No one added yet.</p>;
  }

  return (
    <ul className="member-bar" aria-label="Group members">
      {members.map((member) => (
        <li key={member.id} className="member-pill">
          <span className={`avatar ${avatarTone(member.name)}`} aria-hidden="true">
            {initialsOf(member.name)}
          </span>
          {member.name}
        </li>
      ))}
    </ul>
  );
}
