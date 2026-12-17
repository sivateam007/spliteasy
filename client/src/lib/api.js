const BASE_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '')).replace(/\/$/, '');

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running and try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error || 'The request failed. Try again.');
  }
  return data;
}

export function getPeople() {
  return request('/api/people');
}

export function addPerson(name) {
  return request('/api/people', { method: 'POST', body: { name } });
}

export function removePerson(id) {
  return request(`/api/people/${id}`, { method: 'DELETE' });
}

export function getExpenses() {
  return request('/api/expenses');
}

export function addExpense(expense) {
  return request('/api/expenses', { method: 'POST', body: expense });
}

export function removeExpense(id) {
  return request(`/api/expenses/${id}`, { method: 'DELETE' });
}
