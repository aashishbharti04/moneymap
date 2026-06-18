# Contributing to MoneyMap

Thanks for helping people manage money privately! 💰 Contributions of all kinds are welcome.

## Development setup

No build step, no dependencies:

```bash
git clone https://github.com/aashishbharti04/moneymap
cd moneymap
python -m http.server 8000     # or: npx serve .
# open http://localhost:8000
```

Edit files and refresh. (ES modules require an `http(s)` origin — don't open `index.html` as a `file://`.)

## Project layout

| File | Responsibility |
|------|----------------|
| `assets/js/store.js` | **Data layer** — state shape, CRUD, derived totals, sample data, persistence. All mutations go here. |
| `assets/js/charts.js` | Pure SVG chart builders (donut, grouped bars) — return strings, no DOM. |
| `assets/js/app.js` | Router, views (dashboard/transactions/budgets/settings), modals, formatting, wiring. |
| `assets/css/style.css` | Design system (CSS variables drive both themes). |

## Ground rules

- **Keep it dependency-free and build-free** — vanilla HTML/CSS/JS only.
- **All state changes go through `store.js`** and call `persist()`; views re-render via the
  store subscription. Don't touch `localStorage` from `app.js`.
- **Keep everything local-first** — no servers, no bank APIs, no analytics. Privacy is the point.
- **Escape user input** before inserting HTML (`esc()` in `app.js`).
- Use **local dates** (never `toISOString()` for day/month) so things are correct across time zones.

## Ideas we'd love

- Recurring transactions
- CSV import/export
- Savings goals
- Multi-account support
- Per-category spend trends

## Pull requests

1. Fork → feature branch.
2. Test all four views + dark/light + a narrow viewport; verify totals against known numbers.
3. Open a PR using the template (screenshots welcome).

By contributing you agree your work is licensed under the [MIT License](LICENSE).
