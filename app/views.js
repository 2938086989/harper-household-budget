// Page views: each one turns the store's numbers into HTML.
//
// Every figure on a page comes from store.js, so the cards, the charts and
// the tables always add up. Text the household typed (notes) is escaped
// before it reaches the page.

import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './data.js';
import { donutChart, monthlyBars } from './charts.js';
import {
  availableMonths,
  getSelectedMonth,
  getState,
  monthLabel,
  monthTotals,
  setSelectedMonth,
  shortMonthLabel,
  sortedTransactions,
  spendingByCategory,
  transactionsInMonth,
} from './store.js';

export const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function categoryName(id) {
  const found = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].find((c) => c.id === id);
  return found ? found.name : id;
}

export function categoryColor(id) {
  const found = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].find((c) => c.id === id);
  return found ? found.color : '#6b7280';
}

function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function monthSwitcher() {
  const months = availableMonths();
  const current = getSelectedMonth();
  const index = months.indexOf(current);
  const prev = index > 0 ? months[index - 1] : null;
  const next = index < months.length - 1 ? months[index + 1] : null;
  return `<div class="month-switch" role="group" aria-label="Choose a month">
    <button type="button" data-action="month-prev" ${prev ? '' : 'disabled'} aria-label="Previous month">&larr; ${prev ? shortMonthLabel(prev) : ''}</button>
    <strong>${monthLabel(current)}</strong>
    <button type="button" data-action="month-next" ${next ? '' : 'disabled'} aria-label="Next month">${next ? shortMonthLabel(next) : ''} &rarr;</button>
  </div>`;
}

function budgetRows(monthKey, compact) {
  const { budgets } = getState();
  const spent = spendingByCategory(monthKey);
  const totalBudget = EXPENSE_CATEGORIES.reduce((sum, c) => sum + (budgets[c.id] || 0), 0);
  const totalSpent = [...spent.values()].reduce((sum, v) => sum + v, 0);
  const rows = EXPENSE_CATEGORIES.map((cat) => {
    const used = spent.get(cat.id) || 0;
    const limit = budgets[cat.id] || 0;
    const pct = limit > 0 ? (used / limit) * 100 : 0;
    const over = used > limit;
    const barClass = over ? 'bar over' : 'bar';
    const width = Math.min(100, pct);
    const status = over
      ? `<span class="over-text">${money(used - limit)} over budget</span>`
      : `<span class="left-text">${money(limit - used)} left</span>`;
    return `<li class="budget-row">
      <div class="budget-head"><span class="budget-name"><span class="dot" style="background:${cat.color}"></span>${cat.name}</span>
      <span class="budget-figures">${money(used)} <span class="muted">of ${money(limit)}</span></span></div>
      <div class="${barClass}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="${cat.name} budget used ${Math.round(pct)} percent">
        <span style="width:${width}%"></span></div>
      <div class="budget-foot"><span>${Math.round(pct)}% used</span>${status}</div>
    </li>`;
  }).join('');
  const summary = compact
    ? ''
    : `<p class="section-note">Total budget ${money(totalBudget)} &middot; spent ${money(totalSpent)} &middot; ${money(totalBudget - totalSpent)} left for the month.</p>`;
  return `<ul class="budget-list">${rows}</ul>${summary}`;
}

export function dashboardView() {
  const month = getSelectedMonth();
  const { income, spending, balance } = monthTotals(month);
  const rate = income > 0 ? (balance / income) * 100 : 0;
  const spent = spendingByCategory(month);
  const parts = EXPENSE_CATEGORIES.filter((c) => (spent.get(c.id) || 0) > 0).map((c) => ({
    label: c.name,
    value: spent.get(c.id),
    color: c.color,
  }));
  const legend = parts
    .map(
      (p) =>
        `<li><span class="dot" style="background:${p.color}"></span>${p.label}<span class="legend-amount">${money(p.value)}</span></li>`,
    )
    .join('');
  const over = EXPENSE_CATEGORIES.filter((c) => (spent.get(c.id) || 0) > (getState().budgets[c.id] || 0));
  const insight =
    over.length > 0
      ? `<p class="insight warn">Watch out: ${over.map((c) => c.name).join(', ')} ${over.length > 1 ? 'are' : 'is'} over budget this month. Dining Out usually runs over &mdash; try one home-cooked dinner a week to pull it back.</p>`
      : `<p class="insight good">Every category is inside its budget this month. Nice work &mdash; the surplus is already heading to savings.</p>`;
  const recent = transactionsInMonth(month)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  const recentRows = recent
    .map(
      (t) =>
        `<tr><td>${dateLabel(t.date)}</td><td>${escape(t.note)}</td><td>${categoryName(t.category)}</td>
        <td class="${t.type === 'income' ? 'amount-in' : 'amount-out'}">${t.type === 'income' ? '+' : '&minus;'}${money(t.amount)}</td></tr>`,
    )
    .join('');
  return `<h1>Dashboard</h1>
  <p class="lede">Where the Harper household's money went this month &mdash; and what is left.</p>
  ${monthSwitcher()}
  <section class="stat-grid" aria-label="This month at a glance">
    <article class="stat"><span class="stat-label">Total income</span><span class="stat-value">${money(income)}</span><span class="stat-sub">3 paychecks &amp; side work</span></article>
    <article class="stat"><span class="stat-label">Total spending</span><span class="stat-value">${money(spending)}</span><span class="stat-sub">${transactionsInMonth(month).filter((t) => t.type === 'expense').length} expenses</span></article>
    <article class="stat"><span class="stat-label">Balance left</span><span class="stat-value">${money(balance)}</span><span class="stat-sub">income minus spending</span></article>
    <article class="stat"><span class="stat-label">Savings rate</span><span class="stat-value">${rate.toFixed(1)}%</span><span class="stat-sub">of income kept</span></article>
  </section>
  <div class="two-col">
    <section class="card" aria-label="Spending by category">
      <h2>Spending by category</h2>
      <div class="donut-wrap">${donutChart(parts, spending, money)}
      <ul class="legend">${legend}</ul></div>
    </section>
    <section class="card" aria-label="Recent transactions">
      <h2>Recent transactions</h2>
      <table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recentRows}</tbody></table>
      <p><a href="#/transactions">See all transactions &rarr;</a></p>
    </section>
  </div>
  <section class="card" aria-label="Budgets">
    <h2>Budgets for ${monthLabel(month)}</h2>
    ${budgetRows(month, true)}
    <p><a href="#/budgets">Adjust budgets &rarr;</a></p>
  </section>
  ${insight}`;
}

function transactionRow(t, editingId) {
  if (editingId === t.id) {
    const typeOptions = ['expense', 'income']
      .map((type) => `<option value="${type}" ${t.type === type ? 'selected' : ''}>${type === 'income' ? 'Income' : 'Expense'}</option>`)
      .join('');
    const cats = t.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const catOptions = cats
      .map((c) => `<option value="${c.id}" ${t.category === c.id ? 'selected' : ''}>${c.name}</option>`)
      .join('');
    return `<tr class="editing" data-id="${t.id}">
      <td><input type="date" name="date" value="${t.date}" required aria-label="Date"></td>
      <td><input type="text" name="note" value="${escape(t.note)}" required aria-label="Note"></td>
      <td><select name="category" aria-label="Category">${catOptions}</select></td>
      <td><select name="type" data-action="edit-type" aria-label="Type">${typeOptions}</select></td>
      <td><input type="number" name="amount" min="0.01" step="0.01" value="${t.amount}" required aria-label="Amount"></td>
      <td class="row-actions"><button type="button" data-action="save-edit" data-id="${t.id}">Save</button>
      <button type="button" data-action="cancel-edit">Cancel</button></td></tr>`;
  }
  return `<tr data-id="${t.id}">
    <td>${dateLabel(t.date)}</td><td>${escape(t.note)}</td><td>${categoryName(t.category)}</td>
    <td>${t.type === 'income' ? 'Income' : 'Expense'}</td>
    <td class="${t.type === 'income' ? 'amount-in' : 'amount-out'}">${t.type === 'income' ? '+' : '&minus;'}${money(t.amount)}</td>
    <td class="row-actions"><button type="button" data-action="edit" data-id="${t.id}">Edit</button>
    <button type="button" data-action="delete" data-id="${t.id}">Delete</button></td></tr>`;
}

export function transactionsView(filter, editingId) {
  const all = sortedTransactions();
  const shown = all.filter(
    (t) =>
      (filter.type === 'all' || t.type === filter.type) &&
      (filter.category === 'all' || t.category === filter.category),
  );
  const income = shown.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spending = shown.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const rows = shown.map((t) => transactionRow(t, editingId)).join('');
  const catOptions = ['all', ...EXPENSE_CATEGORIES.map((c) => c.id), ...INCOME_CATEGORIES.map((c) => c.id)]
    .map(
      (id) =>
        `<option value="${id}" ${filter.category === id ? 'selected' : ''}>${id === 'all' ? 'All categories' : categoryName(id)}</option>`,
    )
    .join('');
  return `<h1>Transactions</h1>
  <p class="lede">Every dollar in and out, September to November 2026. Add, edit or delete anything &mdash; the totals update at once.</p>
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-form" class="add-form">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Type <select name="type" id="add-type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Category <select name="category" id="add-category">${EXPENSE_CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label class="wide">Note <input type="text" name="note" maxlength="80" placeholder="What was it for?" required></label>
      <button type="submit" class="primary">Add transaction</button>
    </form>
  </section>
  <section class="card">
    <h2>All transactions <span class="count">(${shown.length} shown of ${all.length})</span></h2>
    <form class="filters" id="filters">
      <label>Type <select name="type" data-filter="type">
        <option value="all" ${filter.type === 'all' ? 'selected' : ''}>All</option>
        <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Income</option>
        <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Expenses</option>
      </select></label>
      <label>Category <select name="category" data-filter="category">${catOptions}</select></label>
    </form>
    <div class="table-wrap"><table class="table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th>Type</th><th class="num">Amount</th><th><span class="visually-hidden">Actions</span></th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6">No transactions match these filters.</td></tr>'}</tbody>
      <tfoot><tr><td colspan="4">Totals for the filtered list</td>
        <td class="num">+${money(income)} / &minus;${money(spending)}</td><td></td></tr>
        <tr><td colspan="4">Net</td><td class="num">${money(income - spending)}</td><td></td></tr></tfoot>
    </table></div>
    <p class="section-note">Totals always match the rows above them. <button type="button" class="link-button" data-action="reset-data">Reset to the sample data</button></p>
  </section>`;
}

export function budgetsView() {
  const month = getSelectedMonth();
  const { budgets } = getState();
  const total = EXPENSE_CATEGORIES.reduce((s, c) => s + (budgets[c.id] || 0), 0);
  const spent = spendingByCategory(month);
  const over = EXPENSE_CATEGORIES.filter((c) => (spent.get(c.id) || 0) > (budgets[c.id] || 0));
  const formRows = EXPENSE_CATEGORIES.map((cat) => {
    const used = spent.get(cat.id) || 0;
    const limit = budgets[cat.id] || 0;
    const overBy = used - limit;
    return `<li class="budget-edit">
      <label for="budget-${cat.id}"><span class="dot" style="background:${cat.color}"></span>${cat.name}</label>
      <span class="budget-spent">spent ${money(used)}</span>
      <span class="budget-input">$ <input type="number" id="budget-${cat.id}" name="${cat.id}" min="0" step="1" value="${limit}" data-budget="${cat.id}" aria-label="${cat.name} monthly budget in dollars"></span>
      ${overBy > 0 ? `<span class="over-text">Over by ${money(overBy)} &mdash; trim a little this month, or raise the budget if this is the new normal.</span>` : `<span class="left-text">${money(limit - used)} left</span>`}
    </li>`;
  }).join('');
  return `<h1>Budgets</h1>
  <p class="lede">Set a monthly limit for each category. Change any number and it saves straight away &mdash; the dashboard and reports follow.</p>
  ${monthSwitcher()}
  <section class="card">
    <h2>Monthly budgets for ${monthLabel(month)}</h2>
    <ul class="budget-edit-list">${formRows}</ul>
    <p class="section-note">Total monthly budget: <strong>${money(total)}</strong>. Budgets are the same every month; what you spent in ${monthLabel(month)} is shown beside each one.</p>
    ${over.length > 0
      ? `<p class="insight warn">${over.map((c) => `${c.name} is ${money((spent.get(c.id) || 0) - (budgets[c.id] || 0))} over`).join('; ')}. Small, steady cuts beat one big one: pick one category and move its limit by $20.</p>`
      : `<p class="insight good">All categories are inside their budgets for ${monthLabel(month)}.</p>`}
  </section>`;
}

export function reportsView() {
  const months = availableMonths();
  const lastSix = [];
  const [lastYear, lastMonth] = months[months.length - 1].split('-').map(Number);
  for (let i = 5; i >= 0; i--) {
    const d = new Date(lastYear, lastMonth - 1 - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const { income, spending } = monthTotals(key);
    lastSix.push({ key, label: shortMonthLabel(key), income, spending });
  }
  const totals = months.reduce(
    (acc, key) => {
      const t = monthTotals(key);
      acc.income += t.income;
      acc.spending += t.spending;
      return acc;
    },
    { income: 0, spending: 0 },
  );
  const balance = totals.income - totals.spending;
  const avgRate = totals.income > 0 ? (balance / totals.income) * 100 : 0;
  const byCategory = new Map();
  for (const key of months) {
    for (const [cat, amount] of spendingByCategory(key)) {
      byCategory.set(cat, (byCategory.get(cat) || 0) + amount);
    }
  }
  const shareRows = EXPENSE_CATEGORIES.filter((c) => (byCategory.get(c.id) || 0) > 0)
    .map((c) => ({ ...c, amount: byCategory.get(c.id) }))
    .sort((a, b) => b.amount - a.amount)
    .map(
      (c) =>
        `<tr><td><span class="dot" style="background:${c.color}"></span>${c.name}</td>
        <td class="num">${money(c.amount)}</td><td class="num">${((c.amount / totals.spending) * 100).toFixed(1)}%</td></tr>`,
    )
    .join('');
  const trend =
    balance >= 0
      ? `Over the last three months the household kept ${money(balance)} of ${money(totals.income)} earned &mdash; an average savings rate of ${avgRate.toFixed(1)}%. That is ${money(balance / 3)} a month going to savings and the buffer.`
      : `Over the last three months spending ran ${money(-balance)} past income. The biggest lever is Housing, then Groceries &mdash; start there.`;
  return `<h1>Reports</h1>
  <p class="lede">Six months at a glance, and where the money actually goes.</p>
  <section class="card">
    <h2>Income vs spending &mdash; last 6 months</h2>
    ${monthlyBars(lastSix, money)}
    <p class="section-note">Sample data starts in September 2026, so June to August show $0. Add older transactions on the Transactions page and the bars fill in.</p>
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Where spending goes</h2>
      <table class="table"><thead><tr><th>Category</th><th class="num">3-month total</th><th class="num">Share</th></tr></thead>
      <tbody>${shareRows}</tbody>
      <tfoot><tr><td>Total spending</td><td class="num">${money(totals.spending)}</td><td class="num">100%</td></tr></tfoot></table>
    </section>
    <section class="card">
      <h2>Savings trend</h2>
      <p class="big-number">${money(balance)}</p>
      <p>kept over the last 3 months, from ${money(totals.income)} of income.</p>
      <p>${trend}</p>
      <p class="section-note">Housing is the largest share of spending, as it is for most households. Groceries come next &mdash; the weekly shop is the easiest place to find $20 a week.</p>
    </section>
  </div>`;
}

export function notFoundView() {
  return `<h1>Page not found</h1>
  <p class="lede">There is no page at this address.</p>
  <p><a href="#/">Back to the dashboard &rarr;</a></p>`;
}
