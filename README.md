<!-- NOTE (to fill in once the GitHub repository exists): replace {owner} and
  {repo} below with the repository's real owner and name, and replace
  {referral_code} with the account's referral code from GET /api/me/referrals.
  The three badges must stay exactly as written. -->
# Household Budget Planner

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/{owner}/{repo}/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/{owner}/{repo}/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site that runs entirely in the browser: a dashboard with
income, spending, balance and savings rate, a spending donut and budget
progress bars, a transactions page where every entry can be added, edited or
deleted, a budgets page with editable monthly limits, and six-month income
and spending reports. It ships with three months of sample data for a
fictional family, and every change is saved in local storage.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Or open `app/index.html` directly in a
browser. No build step, no framework, no network requests: the site is
plain HTML, CSS and JavaScript under `app/`.

## Layout

- `app/index.html` — page shell, navigation, footer
- `app/style.css` — all styling, light theme with one deep green
- `app/data.js` — sample transactions, categories and default budgets
- `app/store.js` — state, localStorage persistence, monthly totals
- `app/charts.js` — hand-drawn SVG donut and bar charts
- `app/views.js` — dashboard, transactions, budgets and reports pages
- `app/main.js` — hash router and every control on the page
- `main.ts` — copies `app/` and `screenshots/` to the output and writes `dossier.json`
- `serve.ts` — tiny static server for local previews
- `screenshots/` — real renders of the site, taken with Playwright

## Data

The sample household is fictional. Amounts are US dollars. The site starts
with 57 transactions across September to November 2026, and the dashboard
defaults to the newest month. Reset to the sample data any time from the
Transactions page.

## Entry

Built for the [make.fun bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457):
make the best household budget site. Referral code: {referral_code}.
