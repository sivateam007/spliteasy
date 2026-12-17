export const MAX_AMOUNT_PAISE = 1000000000;

export function parseAmountPaise(raw) {
  const cleaned = String(raw).trim().replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  return Math.round(Number(cleaned) * 100);
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(paise) {
  return inr.format(paise / 100);
}

export function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function computeTotalPaise(expenses) {
  return expenses.reduce((sum, expense) => sum + expense.amountPaise, 0);
}

export function computeEqualSharePaise(totalPaise, memberCount) {
  if (memberCount === 0) {
    return 0;
  }
  return Math.round(totalPaise / memberCount);
}

export function computeBalances(members, expenses) {
  const paid = new Map(members.map((member) => [member.id, 0]));
  const share = new Map(members.map((member) => [member.id, 0]));

  for (const expense of expenses) {
    paid.set(expense.paidBy, (paid.get(expense.paidBy) ?? 0) + expense.amountPaise);

    const sharers = expense.sharedBy.filter((id) => share.has(id));
    if (sharers.length === 0) {
      continue;
    }

    const base = Math.floor(expense.amountPaise / sharers.length);
    const remainder = expense.amountPaise % sharers.length;
    sharers.forEach((id, index) => {
      share.set(id, share.get(id) + base + (index < remainder ? 1 : 0));
    });
  }

  return members.map((member) => {
    const paidPaise = paid.get(member.id) ?? 0;
    const sharePaise = share.get(member.id) ?? 0;
    return {
      member,
      paidPaise,
      sharePaise,
      balancePaise: paidPaise - sharePaise,
    };
  });
}

export function suggestSettlements(balances) {
  const creditors = balances
    .filter((entry) => entry.balancePaise > 0)
    .map((entry) => ({ name: entry.member.name, amountPaise: entry.balancePaise }))
    .sort((a, b) => b.amountPaise - a.amountPaise || a.name.localeCompare(b.name));

  const debtors = balances
    .filter((entry) => entry.balancePaise < 0)
    .map((entry) => ({ name: entry.member.name, amountPaise: -entry.balancePaise }))
    .sort((a, b) => b.amountPaise - a.amountPaise || a.name.localeCompare(b.name));

  const settlements = [];
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    const amountPaise = Math.min(creditor.amountPaise, debtor.amountPaise);

    settlements.push({ fromName: debtor.name, toName: creditor.name, amountPaise });

    creditor.amountPaise -= amountPaise;
    debtor.amountPaise -= amountPaise;

    if (creditor.amountPaise === 0) {
      creditorIndex += 1;
    }
    if (debtor.amountPaise === 0) {
      debtorIndex += 1;
    }
  }

  return settlements;
}
