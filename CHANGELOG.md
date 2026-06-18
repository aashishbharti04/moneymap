# Changelog

All notable changes to this project are documented here. Format based on
[Keep a Changelog](https://keepachangelog.com/); versioning follows [SemVer](https://semver.org/).

## [1.0.0] — 2026-06-18

### Added
- **Initial release** of MoneyMap — a private, local-first personal finance tracker.
- **Dashboard**: all-time balance, monthly income/expenses, savings rate, spending-by-category
  donut, 6-month income-vs-expense trend, and recent transactions.
- **Transactions**: add/edit/delete income & expenses with category, date, and note; filter by
  type, category, and search; monthly view.
- **Budgets**: per-category monthly limits with live progress bars, over-budget warnings, and a
  budgeted / spent / remaining summary.
- **Settings**: currency picker (₹, $, €, £, ¥, and more), custom categories (name, emoji, color,
  type), and JSON export / import / reset.
- **Month switcher**, **dark/light** mode, responsive and accessible UI.
- Dependency-free SVG charts; **local-date** handling for correct days/months across time zones.
- Everything stored only in the browser (`localStorage`) — nothing uploaded.
- Open-source project files: README, MIT LICENSE, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY,
  issue/PR templates, ARCHITECTURE & DEPLOYMENT docs, and CI + GitHub Pages workflows.
