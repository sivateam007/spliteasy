import { MAX_MEMBERS, THEMES } from './group.js';

const STORAGE_KEY = 'spliteasy.v1';

function isValidMember(value) {
  return Boolean(value) && typeof value.id === 'string' && typeof value.name === 'string' && value.name.trim().length > 0;
}

function isValidExpense(value, memberIds) {
  return (
    Boolean(value) &&
    typeof value.id === 'string' &&
    typeof value.description === 'string' &&
    value.description.trim().length > 0 &&
    Number.isInteger(value.amountPaise) &&
    value.amountPaise > 0 &&
    memberIds.has(value.paidBy) &&
    Array.isArray(value.sharedBy) &&
    value.sharedBy.length > 0 &&
    value.sharedBy.every((id) => memberIds.has(id))
  );
}

export function loadState() {
  let raw;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) {
      return null;
    }
    if (!Array.isArray(parsed.members) || !Array.isArray(parsed.expenses)) {
      return null;
    }

    const members = parsed.members;
    if (members.length > MAX_MEMBERS || !members.every(isValidMember)) {
      return null;
    }
    const memberIds = new Set(members.map((member) => member.id));
    if (memberIds.size !== members.length) {
      return null;
    }
    if (!parsed.expenses.every((expense) => isValidExpense(expense, memberIds))) {
      return null;
    }

    return {
      theme: THEMES.includes(parsed.theme) ? parsed.theme : THEMES[0],
      members: members.map(({ id, name }) => ({ id, name })),
      expenses: parsed.expenses,
    };
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...state }));
  } catch {
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
  }
}
