import { useEffect, useMemo, useState } from 'react';
import Balances from './components/Balances.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import GroupSetup from './components/GroupSetup.jsx';
import Header from './components/Header.jsx';
import SettlementBanner from './components/SettlementBanner.jsx';
import Summary from './components/Summary.jsx';
import { createDemoState, createEmptyState } from './lib/group.js';
import { computeBalances, computeEqualSharePaise, computeTotalPaise, makeId, suggestSettlements } from './lib/money.js';
import { clearState, loadState, saveState } from './lib/storage.js';

export default function App() {
  const [state, setState] = useState(() => loadState() ?? createEmptyState());
  const { theme, members, expenses } = state;

  const isEmpty = members.length === 0 && expenses.length === 0;

  useEffect(() => {
    if (isEmpty) {
      clearState();
    } else {
      saveState(state);
    }
  }, [state, isEmpty]);

  const totalPaise = useMemo(() => computeTotalPaise(expenses), [expenses]);
  const equalSharePaise = computeEqualSharePaise(totalPaise, members.length);
  const balances = useMemo(() => computeBalances(members, expenses), [members, expenses]);
  const settlements = useMemo(() => suggestSettlements(balances), [balances]);

  function addMember(name) {
    setState((prev) => ({
      ...prev,
      members: [...prev.members, { id: makeId(), name }],
    }));
  }

  function addExpense(expense) {
    setState((prev) => ({
      ...prev,
      expenses: [...prev.expenses, { id: makeId(), ...expense }],
    }));
  }

  function deleteExpense(id) {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((expense) => expense.id !== id),
    }));
  }

  function setTheme(value) {
    setState((prev) => ({ ...prev, theme: value }));
  }

  return (
    <div className="page">
      <Header
        theme={theme}
        hasGroup={members.length > 0}
        canReset={!isEmpty}
        onLoadDemo={() => setState(createDemoState())}
        onReset={() => setState(createEmptyState())}
      />

      <main className="layout">
        <div className="column">
          <GroupSetup
            theme={theme}
            members={members}
            onThemeChange={setTheme}
            onAddMember={addMember}
          />
          <ExpenseForm members={members} onAddExpense={addExpense} />
        </div>

        <div className="column">
          <Summary
            totalPaise={totalPaise}
            equalSharePaise={equalSharePaise}
            memberCount={members.length}
            expenseCount={expenses.length}
          />

          <section className="card" aria-labelledby="balances-title">
            <div className="card-head">
              <h2 className="card-title" id="balances-title">Balances</h2>
            </div>
            <Balances balances={balances} />
            {expenses.length > 0 && <SettlementBanner settlements={settlements} />}
          </section>

          <ExpenseList expenses={expenses} members={members} onDelete={deleteExpense} />
        </div>
      </main>
    </div>
  );
}
