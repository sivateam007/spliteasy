import { useEffect, useMemo, useState } from 'react';
import Balances from './components/Balances.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import GroupSetup from './components/GroupSetup.jsx';
import Header from './components/Header.jsx';
import SettlementBanner from './components/SettlementBanner.jsx';
import Summary from './components/Summary.jsx';
import * as api from './lib/api.js';
import { computeBalances, computeEqualSharePaise, computeTotalPaise, suggestSettlements } from './lib/money.js';

export default function App() {
  const [people, setPeople] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');

  async function loadData() {
    setStatus('loading');
    setLoadError('');
    try {
      const [peopleData, expensesData] = await Promise.all([api.getPeople(), api.getExpenses()]);
      setPeople(peopleData);
      setExpenses(expensesData);
      setStatus('ready');
    } catch (error) {
      setLoadError(error.message);
      setStatus('error');
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const totalPaise = useMemo(() => computeTotalPaise(expenses), [expenses]);
  const equalSharePaise = computeEqualSharePaise(totalPaise, people.length);
  const balances = useMemo(() => computeBalances(people, expenses), [people, expenses]);
  const settlements = useMemo(() => suggestSettlements(balances), [balances]);

  async function addPerson(name) {
    const person = await api.addPerson(name);
    setPeople((prev) => [...prev, person]);
  }

  async function removePerson(person) {
    setActionError('');
    try {
      await api.removePerson(person._id);
      setPeople((prev) => prev.filter((entry) => entry._id !== person._id));
      setExpenses((prev) => prev.filter((expense) => expense.paidBy.toLowerCase() !== person.name.toLowerCase()));
    } catch (error) {
      setActionError(error.message);
    }
  }

  async function addExpense(expense) {
    const saved = await api.addExpense(expense);
    setExpenses((prev) => [saved, ...prev]);
  }

  async function deleteExpense(id) {
    setActionError('');
    try {
      await api.removeExpense(id);
      setExpenses((prev) => prev.filter((expense) => expense._id !== id));
    } catch (error) {
      setActionError(error.message);
    }
  }

  return (
    <div className="page">
      <Header peopleCount={people.length} />

      {status === 'loading' && (
        <main className="card state-card" role="status" aria-live="polite">
          <p className="state-title">Loading…</p>
          <p className="state-text">Fetching people and expenses from the server.</p>
        </main>
      )}

      {status === 'error' && (
        <main className="card state-card" role="alert">
          <p className="state-title">Could not load your data</p>
          <p className="state-text">{loadError}</p>
          <button type="button" className="btn btn--primary" onClick={loadData}>
            Try Again
          </button>
        </main>
      )}

      {status === 'ready' && (
        <>
          {actionError && (
            <div className="alert" role="alert">
              <span>{actionError}</span>
              <button type="button" className="alert-btn" onClick={() => setActionError('')}>
                Dismiss
              </button>
            </div>
          )}

          <main className="layout">
            <div className="column">
              <GroupSetup people={people} onAddPerson={addPerson} onRemovePerson={removePerson} />
              <ExpenseForm people={people} onAddExpense={addExpense} />
            </div>

            <div className="column">
              <Summary
                totalPaise={totalPaise}
                equalSharePaise={equalSharePaise}
                memberCount={people.length}
                expenseCount={expenses.length}
              />

              <section className="card" aria-labelledby="balances-title">
                <div className="card-head">
                  <h2 className="card-title" id="balances-title">Balances</h2>
                </div>
                <Balances balances={balances} />
                {expenses.length > 0 && <SettlementBanner settlements={settlements} />}
              </section>

              <ExpenseList expenses={expenses} onDelete={deleteExpense} />
            </div>
          </main>
        </>
      )}

      <footer className="footer">Developed by Siva</footer>
    </div>
  );
}
