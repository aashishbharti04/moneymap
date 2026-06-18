# Security Policy

## Reporting a Vulnerability

Please **do not open a public issue** for security problems. Email
**aashish@marketdoctorsonline.com** with a description, reproduction steps, and impact.
You'll get an acknowledgement within a few days.

## Security posture

MoneyMap is safe by construction:

- **No backend, no database, no accounts, no bank connections** — it's a static site.
- **No data leaves your device** — all transactions, budgets, and settings live in the browser's
  `localStorage`. The only network request is loading the UI web font.
- **No secrets** — there are no API keys or credentials anywhere in this repo.
- **XSS-safe rendering** — user-supplied values (notes, category names) are HTML-escaped before
  insertion into the DOM; imported JSON is parsed, never executed.
- **No third-party runtime dependencies**, no `eval`, no remote code.

> MoneyMap stores financial data locally and unencrypted in your browser. On shared computers,
> use **Export** for backups and clear site data when finished.
