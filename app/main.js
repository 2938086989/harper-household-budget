// Entry point: hash router, rendering and all the controls.
//
// Routes: #/ dashboard, #/transactions, #/budgets, #/reports.
// Every control on the page works through this file: the month switcher,
// the add/edit/delete transaction forms, the category and type filters, the
// budget inputs and the reset button. window.__shotReady is false while a
// page renders and true once it is on screen, so a screenshot script knows
// when to capture.

import { EXPENSE_CATEGORIES, HOUSEHOLD_NAME, INCOME_CATEGORIES } from './data.js';
import {
  addTransaction,
  availableMonths,
  deleteTransaction,
  getSelectedMonth,
  resetToSampleData,
  setBudget,
  setSelectedMonth,
  updateTransaction,
} from './store.js';
import { budgetsView, dashboardView, notFoundView, reportsView, transactionsView } from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.site-nav a')];

const filter = { type: 'all', category: 'all' };
let editingId = null;

function route() {
  const hash = window.location.hash || '#/';
  if (hash === '#/' || hash === '#') return 'dashboard';
  if (hash === '#/transactions') return 'transactions';
  if (hash === '#/budgets') return 'budgets';
  if (hash === '#/reports') return 'reports';
  return 'not-found';
}

function render() {
  window.__shotReady = false;
  const current = route();
  for (const link of navLinks) {
    const target = link.getAttribute('href');
    const on =
      (current === 'dashboard' && target === '#/') ||
      (current === 'transactions' && target === '#/transactions') ||
      (current === 'budgets' && target === '#/budgets') ||
      (current === 'reports' && target === '#/reports');
    if (on) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (current === 'dashboard') {
    document.title = `${HOUSEHOLD_NAME} Budget`;
    app.innerHTML = dashboardView();
  } else if (current === 'transactions') {
    document.title = `Transactions | ${HOUSEHOLD_NAME} Budget`;
    app.innerHTML = transactionsView(filter, editingId);
  } else if (current === 'budgets') {
    document.title = `Budgets | ${HOUSEHOLD_NAME} Budget`;
    app.innerHTML = budgetsView();
  } else if (current === 'reports') {
    document.title = `Reports | ${HOUSEHOLD_NAME} Budget`;
    app.innerHTML = reportsView();
  } else {
    document.title = `Not found | ${HOUSEHOLD_NAME} Budget`;
    app.innerHTML = notFoundView();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function stepMonth(direction) {
  const months = availableMonths();
  const index = months.indexOf(getSelectedMonth());
  const next = months[index + direction];
  if (next) {
    setSelectedMonth(next);
    render();
  }
}

function categoryOptionsFor(type) {
  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
}

function readTransactionForm(form) {
  const data = new FormData(form);
  const amount = Number(data.get('amount'));
  if (!data.get('date') || !data.get('note') || !Number.isFinite(amount) || amount <= 0) return null;
  return {
    date: String(data.get('date')),
    type: String(data.get('type')),
    category: String(data.get('category')),
    amount: Math.round(amount * 100) / 100,
    note: String(data.get('note')).trim(),
  };
}

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'month-prev') stepMonth(-1);
  else if (action === 'month-next') stepMonth(1);
  else if (action === 'edit') {
    editingId = button.dataset.id;
    render();
  } else if (action === 'cancel-edit') {
    editingId = null;
    render();
  } else if (action === 'delete') {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(button.dataset.id);
      render();
    }
  } else if (action === 'save-edit') {
    const row = button.closest('tr');
    const entry = readTransactionForm(row);
    if (!entry) {
      window.alert('Please fill in a date, a note and an amount over $0.');
      return;
    }
    updateTransaction(button.dataset.id, entry);
    editingId = null;
    render();
  } else if (action === 'reset-data') {
    if (window.confirm('Replace everything with the original sample data? Your changes will be lost.')) {
      resetToSampleData();
      editingId = null;
      render();
    }
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  if (event.target.id !== 'add-form') return;
  const entry = readTransactionForm(event.target);
  if (!entry) {
    window.alert('Please fill in a date, a note and an amount over $0.');
    return;
  }
  addTransaction(entry);
  event.target.reset();
  document.getElementById('add-type').value = 'expense';
  document.getElementById('add-category').innerHTML = categoryOptionsFor('expense');
  document.querySelector('#add-form input[name="date"]').value = '2026-11-26';
  render();
});

app.addEventListener('change', (event) => {
  const target = event.target;
  if (target.id === 'add-type') {
    document.getElementById('add-category').innerHTML = categoryOptionsFor(target.value);
    return;
  }
  if (target.dataset.filter) {
    filter[target.dataset.filter] = target.value;
    editingId = null;
    render();
    return;
  }
  if (target.dataset.budget) {
    const amount = Number(target.value);
    if (Number.isFinite(amount) && amount >= 0) setBudget(target.dataset.budget, Math.round(amount * 100) / 100);
    render();
    return;
  }
  if (target.dataset.action === 'edit-type') {
    const row = target.closest('tr');
    const select = row.querySelector('select[name="category"]');
    select.innerHTML = categoryOptionsFor(target.value);
  }
});

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});

render();
