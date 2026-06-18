<div align="center">

# 💰 MoneyMap

### Private, local-first personal finance tracker — for everyone

Track income, expenses, and budgets with beautiful insights — **100% in your browser**.
No signup, no bank logins, no uploads. Your financial data never leaves your device.

<p>
  <img alt="Stack" src="https://img.shields.io/badge/Stack-Vanilla%20JS-10b981?style=for-the-badge&labelColor=0C111B">
  <img alt="Local-first" src="https://img.shields.io/badge/Local--first-No%20bank%20logins-34d399?style=for-the-badge&labelColor=0C111B">
  <img alt="No deps" src="https://img.shields.io/badge/Dependencies-ZERO-22c55e?style=for-the-badge&labelColor=0C111B">
  <img alt="License" src="https://img.shields.io/badge/License-MIT-fbbf24?style=for-the-badge&labelColor=0C111B">
</p>

<a href="https://aashishbharti04.github.io/moneymap/"><b>🚀 Live demo</b></a> ·
<a href="docs/ARCHITECTURE.md">🏛️ Architecture</a> ·
<a href="CONTRIBUTING.md">🤝 Contributing</a>

</div>

---

## 📖 Project overview

Most budgeting apps ask you to hand over bank credentials and sync your transactions to a
server. **MoneyMap** takes the opposite approach: it's a complete personal-finance tracker that
runs entirely in your browser and stores everything **only on your device**. Add transactions,
organize them by category, set monthly budgets, and see where your money goes — privately, for
free, with no account.

## 📸 Screenshot

<div align="center">
  <img src="docs/screenshot.svg" alt="MoneyMap dashboard: balance/income/expense/savings stats, spending donut, 6-month income-vs-expense bars, and recent transactions" width="880">
  <p><sub>The dashboard — key stats, spending breakdown, 6-month trend, and recent activity (dark mode).</sub></p>
</div>

## ✨ Features

- 📊 **Dashboard** — all-time balance, monthly income/expenses, savings rate, spending-by-category donut, 6-month income-vs-expense trend, and recent transactions
- 💸 **Transactions** — add/edit/delete income & expenses with categories, dates, and notes; filter by type, category, or search
- 🎯 **Budgets** — set a monthly limit per category and watch live progress bars (with over-budget warnings) and a budget vs. spent vs. remaining summary
- 🗓️ **Month switcher** — review any month's finances
- 🏷️ **Custom categories** — edit the defaults or add your own (name, emoji icon, color, type)
- 💱 **Currency picker** — ₹, $, €, £, ¥, and more
- 💾 **Export / import** your data as JSON — true ownership and easy backups
- 🌗 **Dark / light** mode; responsive (mobile/tablet/desktop); accessible
- 🔒 **100% local-first** — no servers, no accounts, no tracking; works offline
- 🧩 **Zero dependencies, zero build step**

## 🚀 Installation

Static site — no build, no install.

```bash
git clone https://github.com/aashishbharti04/moneymap
cd moneymap
python -m http.server 8000        # or: npx serve .
# open http://localhost:8000
```

Or just open the [live demo](https://aashishbharti04.github.io/moneymap/).

## 🕹️ Usage

1. Click **✨ Load sample data** to explore, or **+ Add** your first transaction.
2. Use the **month picker** (top bar) to view any month.
3. Open **Budgets** and type a monthly limit per category — progress bars turn red when you go over.
4. In **Settings**, change your **currency**, manage **categories**, and **export** a JSON backup.
5. Toggle **🌙 / ☀️** for dark/light.

> 💡 Your data lives in this browser's `localStorage`. Clearing site data erases it — use
> **Export** (Settings) for backups, and **Import** to restore or move to another device.

## ⚙️ Configuration

No configuration or secrets. Currency, categories, budgets, theme, and transactions are all
stored locally and editable in-app.

## ☁️ Deployment

Auto-deploys to **GitHub Pages** via [`.github/workflows/pages.yml`](.github/workflows/pages.yml)
(Settings → Pages → Source: **GitHub Actions**). Fully static, so it also runs on Netlify,
Vercel, Cloudflare Pages, or any web server. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## 🗂️ Folder structure

```
moneymap/
├── index.html              # app shell (sidebar, topbar, modal & toast hosts)
├── assets/
│   ├── css/style.css       # design system: themes, layout, components, responsive
│   └── js/
│       ├── store.js        # local-first data layer (state, CRUD, derived totals, sample)
│       ├── charts.js       # dependency-free SVG charts (donut, grouped bars)
│       └── app.js          # router, views, modals, formatting, wiring
├── docs/                   # architecture, deployment, screenshot
└── .github/                # workflows + issue/PR templates
```

## ❓ FAQ

**Does it connect to my bank?** No — and that's the point. You enter transactions yourself;
nothing is linked or uploaded.

**Where is my data?** In your browser's `localStorage`, on your device only. Export to back up.

**Can I sync across devices?** Not built-in (it's backend-free by design). Export on one device
and import on another.

**Which currencies are supported?** A set of common ones in Settings; the symbol is display-only,
so any amounts you enter work regardless.

**Does it work offline?** Yes, once loaded (only the web font is fetched).

## 🤝 Contributing

PRs welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md). Security reports: [SECURITY.md](SECURITY.md).

## 📄 License

[MIT](LICENSE) © Aashish Bharti — free for educational, learning, and community use.

---

<div align="center">

### 📬 Contact & Connect

**Email:** [aashish@marketdoctorsonline.com](mailto:aashish@marketdoctorsonline.com)

[LinkedIn](https://in.linkedin.com/in/aashana1012) ·
[GitHub](https://github.com/aashishbharti04) ·
[YouTube](https://www.youtube.com/@CodeWithAsur) ·
[Instagram](https://www.instagram.com/asurwave1012)

<sub>© MoneyMap. All rights reserved. · This project is open source and available for
educational, learning, and community contributions.</sub>

</div>
