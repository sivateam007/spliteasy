import { makeId } from './money.js';

export const MIN_MEMBERS = 2;
export const MAX_MEMBERS = 6;
export const MAX_NAME_LENGTH = 24;
export const THEMES = ['Trip', 'Hostel', 'Flat rent', 'Party'];

export function normalizeName(raw) {
  return raw.trim().replace(/\s+/g, ' ');
}

export function isDuplicateName(members, name) {
  const key = name.toLowerCase();
  return members.some((member) => member.name.toLowerCase() === key);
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

export function createEmptyState() {
  return { theme: THEMES[0], members: [], expenses: [] };
}

export function createDemoState() {
  const aman = { id: makeId(), name: 'Aman' };
  const riya = { id: makeId(), name: 'Riya' };
  const karan = { id: makeId(), name: 'Karan' };
  const everyone = [aman.id, riya.id, karan.id];

  return {
    theme: 'Trip',
    members: [aman, riya, karan],
    expenses: [
      { id: makeId(), description: 'Dinner', amountPaise: 90000, paidBy: aman.id, sharedBy: everyone },
      { id: makeId(), description: 'Snacks', amountPaise: 30000, paidBy: riya.id, sharedBy: everyone },
    ],
  };
}
