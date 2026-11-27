// State and persistence for the budget site.
//
// The store owns the household's transactions and monthly budgets. On first
// run it seeds both from the sample data in data.js and saves them to
// localStorage, so the family's edits survive reloads and the site never
// needs the network. Nothing here fetches, posts or reads a cookie.

import { MONTHLY_BUDGETS, SAMPLE_MONTHS, SAMPLE_TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'harper-household-budget-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !Array.isArray(parsed.transactions) ||
      !parsed.transactions.every(isValidTransaction) ||
      !isValidBudgets(parsed.budgets)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// A stored transaction is only usable if it has every field the store and
// the views rely on, in the right shape. One bad entry (a null date, a
// string amount, ...) would otherwise crash the app at load or poison
// every total with NaN, so anything malformed falls back to the sample data.
function isValidTransaction(t) {
  return (
    t !== null &&
    typeof t === 'object' &&
    typeof t.id === 'string' &&
    typeof t.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.category === 'string' &&
    typeof t.amount === 'number' &&
    Number.isFinite(t.amount) &&
    typeof t.note === 'string'
  );
}

function isValidBudgets(budgets) {
  return (
    typeof budgets === 'object' &&
    budgets !== null &&
    Object.values(budgets).every((v) => typeof v === 'number' && Number.isFinite(v))
  );
}

function seedState() {
  return { transactions: clone(SAMPLE_TRANSACTIONS), budgets: { ...MONTHLY_BUDGETS } };
}

let state = loadFromStorage() || seedState();

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the site keeps working in memory.
  }
}

// The month the dashboard and reports focus on, as 'YYYY-MM'. It starts at
// the newest month the household has data for.
let selectedMonth = latestMonth();

export function getState() {
  return state;
}

export function getSelectedMonth() {
  return selectedMonth;
}

export function setSelectedMonth(monthKey) {
  if (availableMonths().includes(monthKey)) selectedMonth = monthKey;
}

export function availableMonths() {
  const keys = new Set(SAMPLE_MONTHS);
  for (const t of state.transactions) keys.add(t.date.slice(0, 7));
  return [...keys].sort();
}

export function latestMonth() {
  const months = availableMonths();
  return months[months.length - 1];
}

export function monthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function shortMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function transactionsInMonth(monthKey) {
  return state.transactions.filter((t) => t.date.startsWith(monthKey));
}

export function monthTotals(monthKey) {
  let income = 0;
  let spending = 0;
  for (const t of transactionsInMonth(monthKey)) {
    if (t.type === 'income') income += t.amount;
    else spending += t.amount;
  }
  return { income, spending, balance: income - spending };
}

export function spendingByCategory(monthKey) {
  const totals = new Map();
  for (const t of transactionsInMonth(monthKey)) {
    if (t.type !== 'expense') continue;
    totals.set(t.category, (totals.get(t.category) || 0) + t.amount);
  }
  return totals;
}

export function addTransaction(entry) {
  const id = `u${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const transaction = { id, ...entry };
  state.transactions.push(transaction);
  persist();
  return transaction;
}

export function updateTransaction(id, patch) {
  const found = state.transactions.find((t) => t.id === id);
  if (!found) return false;
  Object.assign(found, patch);
  persist();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length === before) return false;
  persist();
  return true;
}

export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = amount;
  persist();
}

export function resetToSampleData() {
  state = seedState();
  selectedMonth = latestMonth();
  persist();
}

export function sortedTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
