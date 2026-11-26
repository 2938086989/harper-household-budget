// Sample data for the Harper household budget site.
//
// Everything here is invented sample data for one fictional family of four.
// Amounts are US dollars. The site ships with three months of it (September
// to November 2026) so every page has real figures to show on first load.
// The store (store.js) copies this list into localStorage the first time the
// site runs, and every later change the user makes lives in localStorage.

export const HOUSEHOLD_NAME = 'Harper Household';

export const EXPENSE_CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#166534' },
  { id: 'groceries', name: 'Groceries', color: '#15803d' },
  { id: 'transport', name: 'Transport', color: '#0369a1' },
  { id: 'dining', name: 'Dining Out', color: '#b45309' },
  { id: 'utilities', name: 'Utilities', color: '#6d28d9' },
  { id: 'entertainment', name: 'Entertainment', color: '#be185d' },
  { id: 'healthcare', name: 'Healthcare', color: '#0e7490' },
  { id: 'savings', name: 'Savings', color: '#65a30d' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', color: '#166534' },
  { id: 'freelance', name: 'Freelance', color: '#0369a1' },
  { id: 'other-income', name: 'Other Income', color: '#65a30d' },
];

// The monthly budget for each expense category. These are the defaults the
// site ships with; the Budgets page lets the household change any of them.
export const MONTHLY_BUDGETS = {
  housing: 1850,
  groceries: 620,
  transport: 280,
  dining: 100,
  utilities: 210,
  entertainment: 150,
  healthcare: 120,
  savings: 500,
};

// One transaction: { id, date, type, category, amount, note }.
// type is 'income' or 'expense'; category is an id from the lists above.
// 57 transactions: 20 in September, 19 in October, 18 in November 2026.
export const SAMPLE_TRANSACTIONS = [
  // ---- September 2026 ----
  { id: 't001', date: '2026-09-01', type: 'expense', category: 'housing', amount: 1850.0, note: 'Monthly rent' },
  { id: 't002', date: '2026-09-01', type: 'income', category: 'salary', amount: 5200.0, note: 'Monthly salary' },
  { id: 't003', date: '2026-09-03', type: 'expense', category: 'groceries', amount: 142.6, note: 'Weekly grocery shop' },
  { id: 't004', date: '2026-09-05', type: 'expense', category: 'transport', amount: 96.0, note: 'Monthly transit pass' },
  { id: 't005', date: '2026-09-06', type: 'expense', category: 'dining', amount: 58.4, note: 'Dinner with friends' },
  { id: 't006', date: '2026-09-08', type: 'expense', category: 'utilities', amount: 86.2, note: 'Electricity bill' },
  { id: 't007', date: '2026-09-10', type: 'expense', category: 'groceries', amount: 128.35, note: 'Weekly grocery shop' },
  { id: 't008', date: '2026-09-12', type: 'income', category: 'freelance', amount: 480.0, note: 'Website design project' },
  { id: 't009', date: '2026-09-12', type: 'expense', category: 'entertainment', amount: 34.0, note: 'Movie night' },
  { id: 't010', date: '2026-09-14', type: 'expense', category: 'transport', amount: 42.5, note: 'Fuel' },
  { id: 't011', date: '2026-09-15', type: 'expense', category: 'healthcare', amount: 28.9, note: 'Pharmacy' },
  { id: 't012', date: '2026-09-17', type: 'expense', category: 'groceries', amount: 151.8, note: 'Weekly grocery shop' },
  { id: 't013', date: '2026-09-18', type: 'income', category: 'other-income', amount: 120.0, note: 'Sold old bicycle' },
  { id: 't014', date: '2026-09-19', type: 'expense', category: 'dining', amount: 32.75, note: 'Lunch downtown' },
  { id: 't015', date: '2026-09-21', type: 'expense', category: 'utilities', amount: 65.0, note: 'Internet bill' },
  { id: 't016', date: '2026-09-24', type: 'expense', category: 'groceries', amount: 119.45, note: 'Weekly grocery shop' },
  { id: 't017', date: '2026-09-25', type: 'expense', category: 'entertainment', amount: 15.99, note: 'Streaming subscription' },
  { id: 't018', date: '2026-09-27', type: 'expense', category: 'transport', amount: 18.6, note: 'Rideshare home' },
  { id: 't019', date: '2026-09-28', type: 'expense', category: 'savings', amount: 500.0, note: 'Transfer to savings account' },
  { id: 't020', date: '2026-09-30', type: 'expense', category: 'dining', amount: 41.2, note: 'Takeout dinner' },
  // ---- October 2026 ----
  { id: 't021', date: '2026-10-01', type: 'expense', category: 'housing', amount: 1850.0, note: 'Monthly rent' },
  { id: 't022', date: '2026-10-01', type: 'income', category: 'salary', amount: 5200.0, note: 'Monthly salary' },
  { id: 't023', date: '2026-10-02', type: 'expense', category: 'groceries', amount: 138.9, note: 'Weekly grocery shop' },
  { id: 't024', date: '2026-10-04', type: 'expense', category: 'transport', amount: 96.0, note: 'Monthly transit pass' },
  { id: 't025', date: '2026-10-07', type: 'expense', category: 'dining', amount: 84.5, note: 'Birthday dinner' },
  { id: 't026', date: '2026-10-09', type: 'expense', category: 'groceries', amount: 156.2, note: 'Weekly grocery shop' },
  { id: 't027', date: '2026-10-10', type: 'expense', category: 'utilities', amount: 92.75, note: 'Electricity bill' },
  { id: 't028', date: '2026-10-12', type: 'expense', category: 'healthcare', amount: 85.0, note: 'Dentist checkup' },
  { id: 't029', date: '2026-10-13', type: 'expense', category: 'transport', amount: 48.3, note: 'Fuel' },
  { id: 't030', date: '2026-10-15', type: 'income', category: 'freelance', amount: 350.0, note: 'Logo design project' },
  { id: 't031', date: '2026-10-16', type: 'expense', category: 'groceries', amount: 131.4, note: 'Weekly grocery shop' },
  { id: 't032', date: '2026-10-18', type: 'expense', category: 'entertainment', amount: 72.0, note: 'Concert tickets' },
  { id: 't033', date: '2026-10-20', type: 'expense', category: 'utilities', amount: 48.6, note: 'Water bill' },
  { id: 't034', date: '2026-10-22', type: 'income', category: 'other-income', amount: 96.4, note: 'Tax refund' },
  { id: 't035', date: '2026-10-23', type: 'expense', category: 'groceries', amount: 144.85, note: 'Weekly grocery shop' },
  { id: 't036', date: '2026-10-24', type: 'expense', category: 'dining', amount: 38.9, note: 'Takeout dinner' },
  { id: 't037', date: '2026-10-26', type: 'expense', category: 'transport', amount: 22.4, note: 'Rideshare home' },
  { id: 't038', date: '2026-10-28', type: 'expense', category: 'savings', amount: 500.0, note: 'Transfer to savings account' },
  { id: 't039', date: '2026-10-30', type: 'expense', category: 'groceries', amount: 122.1, note: 'Weekly grocery shop' },
  // ---- November 2026 ----
  { id: 't040', date: '2026-11-01', type: 'expense', category: 'housing', amount: 1850.0, note: 'Monthly rent' },
  { id: 't041', date: '2026-11-01', type: 'income', category: 'salary', amount: 5200.0, note: 'Monthly salary' },
  { id: 't042', date: '2026-11-02', type: 'expense', category: 'groceries', amount: 146.75, note: 'Weekly grocery shop' },
  { id: 't043', date: '2026-11-03', type: 'expense', category: 'transport', amount: 96.0, note: 'Monthly transit pass' },
  { id: 't044', date: '2026-11-05', type: 'expense', category: 'dining', amount: 64.2, note: 'Dinner out' },
  { id: 't045', date: '2026-11-07', type: 'expense', category: 'utilities', amount: 88.4, note: 'Electricity bill' },
  { id: 't046', date: '2026-11-09', type: 'expense', category: 'groceries', amount: 152.3, note: 'Weekly grocery shop' },
  { id: 't047', date: '2026-11-11', type: 'expense', category: 'healthcare', amount: 34.5, note: 'Pharmacy' },
  { id: 't048', date: '2026-11-13', type: 'expense', category: 'transport', amount: 45.8, note: 'Fuel' },
  { id: 't049', date: '2026-11-14', type: 'income', category: 'freelance', amount: 640.0, note: 'Illustration work' },
  { id: 't050', date: '2026-11-15', type: 'expense', category: 'entertainment', amount: 36.0, note: 'Movie night' },
  { id: 't051', date: '2026-11-16', type: 'expense', category: 'groceries', amount: 139.6, note: 'Weekly grocery shop' },
  { id: 't052', date: '2026-11-18', type: 'expense', category: 'dining', amount: 47.9, note: 'Lunch with colleagues' },
  { id: 't053', date: '2026-11-20', type: 'income', category: 'other-income', amount: 85.0, note: 'Refund for returned item' },
  { id: 't054', date: '2026-11-20', type: 'expense', category: 'utilities', amount: 65.0, note: 'Internet bill' },
  { id: 't055', date: '2026-11-22', type: 'expense', category: 'transport', amount: 19.75, note: 'Rideshare home' },
  { id: 't056', date: '2026-11-23', type: 'expense', category: 'groceries', amount: 127.45, note: 'Weekly grocery shop' },
  { id: 't057', date: '2026-11-25', type: 'expense', category: 'savings', amount: 500.0, note: 'Transfer to savings account' },
];

// Months the sample data covers, oldest first, as 'YYYY-MM' keys.
export const SAMPLE_MONTHS = ['2026-09', '2026-10', '2026-11'];
