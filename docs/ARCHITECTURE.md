# Architecture

MoneyMap is a **local-first, zero-dependency single-page app** with a small, predictable
data-flow: the whole UI is a function of one state object.

```
            ┌──────────────────────────────────────────────┐
            │                  store.js                     │
            │  state = { settings, categories,              │
            │            transactions, budgets }            │
            │  CRUD + derived totals → persist() →          │
            │  localStorage + emit()                        │
            └───────────────┬───────────────▲──────────────┘
                            │ subscribe()    │ mutations
                            ▼                │
            ┌──────────────────────────────────────────────┐
            │                   app.js                      │
            │  render() reads state → builds the view       │
            │  event delegation → store mutations           │
            │  formatting / modals / router / theme / I/O   │
            └───────────────┬──────────────────────────────┘
                            │ uses
                            ▼
                       charts.js  (pure SVG: donut, grouped bars)
```

## Data flow (unidirectional)

1. A user action fires a delegated handler in `app.js`.
2. The handler calls a **mutation** in `store.js` (e.g. `addTransaction`, `setBudget`).
3. The mutation updates `state`, calls `persist()` → writes `localStorage` → `emit()`.
4. Subscribers run; `app.js`'s subscription calls `render()`.
5. `render()` rebuilds the current view from fresh state.

Single source of truth = `state` in `store.js`. Views never keep their own copy of data.

## Derived calculations

`store.js` exposes pure helpers used by the dashboard and budgets:

- `monthTotals(month)` → `{ income, expense, net }` for a `YYYY-MM`.
- `allTimeBalance()` → income − expense across all transactions.
- `spendByCategory(month)` → `{ categoryId: amount }` for expenses.

The dashboard's donut and 6-month bars, and the budget progress bars, are all computed from
these — keeping the math in one tested place.

## Notable decisions

- **Local-first**: no backend or bank links means real privacy, free hosting, and instant use.
  Trade-off: no cross-device sync — solved with JSON export/import.
- **Local dates everywhere**: day/month come from `getFullYear/Month/Date`, never
  `toISOString()`, so a transaction added at 1 AM in IST isn't filed under "yesterday" (UTC).
- **Event delegation**: one listener per host element dispatches on `data-*`, so views can be
  re-rendered as strings without rebinding handlers.
- **SVG charts as strings**: charts render in the same pass as the rest of the view — no chart library.
