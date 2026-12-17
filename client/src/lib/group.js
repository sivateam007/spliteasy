export const MIN_MEMBERS = 2;
export const MAX_MEMBERS = 6;
export const MAX_NAME_LENGTH = 24;

export function normalizeName(raw) {
  return raw.trim().replace(/\s+/g, ' ');
}

export function isDuplicateName(people, name) {
  const key = name.toLowerCase();
  return people.some((person) => person.name.toLowerCase() === key);
}

export function initialsOf(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export function avatarTone(name) {
  let sum = 0;
  for (const char of name) {
    sum += char.codePointAt(0);
  }
  return `avatar--${(sum % 5) + 1}`;
}
