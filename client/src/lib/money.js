export const MAX_AMOUNT_PAISE = 1000000000;

export function parseAmountPaise(raw) {
  const cleaned = String(raw).trim().replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  return Math.round(Number(cleaned) * 100);
}

export function toPaise(amount) {
  return Math.round(amount * 100);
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

export function computeTotalPaise(expenses) {
  return expenses.reduce((sum, expense) => sum + toPaise(expense.amount), 0);
}

export function computeEqualSharePaise(totalPaise, peopleCount) {
  if (peopleCount === 0) {
    return 0;
  }
  return Math.round(totalPaise / peopleCount);
}

export function computeBalances(people, expenses) {
  const paid = new Map(people.map((person) => [person.name, 0]));
  const share = new Map(people.map((person) => [person.name, 0]));

  for (const expense of expenses) {
    const amountPaise = toPaise(expense.amount);
    paid.set(expense.paidBy, (paid.get(expense.paidBy) ?? 0) + amountPaise);

    if (people.length === 0) {
      continue;
    }

    const base = Math.floor(amountPaise / people.length);
    const remainder = amountPaise % people.length;
    people.forEach((person, index) => {
      share.set(person.name, share.get(person.name) + base + (index < remainder ? 1 : 0));
    });
  }

  return people.map((person) => {
    const paidPaise = paid.get(person.name) ?? 0;
    const sharePaise = share.get(person.name) ?? 0;
    return {
      member: person,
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
