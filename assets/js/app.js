import * as store from "./store.js";
import { donut, groupedBars } from "./charts.js";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- formatting ----------
function fmt(n) {
  const sym = store.getSettings().currency;
  const neg = n < 0;
  const v = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Math.abs(n));
  return `${neg ? "−" : ""}${sym}${v}`;
}
const catOf = (id) => store.getCategory(id) || { name: "Uncategorized", icon: "❓", color: "#64748b", type: "expense" };
function monthLabel(ym) {
  const [y, m] = ym.split("-");
  return new Date(+y, +m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
function lastMonths(ym, count) {
  const [y, m] = ym.split("-").map(Number);
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

// ---------- ui state ----------
let route = "dashboard";
let month = store.thisMonth();
let filters = { type: "all", category: "all", search: "" };

// ---------- toast ----------
function toast(msg, kind = "ok") {
  const t = document.createElement("div");
  t.className = `toast ${kind}`; t.textContent = msg;
  $("#toast-host").appendChild(t);
  setTimeout(() => { t.classList.add("hide"); setTimeout(() => t.remove(), 300); }, 2200);
}

// ---------- modal ----------
const overlay = $("#modal-overlay");
function openModal(title, body) { $("#modal-title").textContent = title; $("#modal-body").innerHTML = body; overlay.hidden = false; const f = $("#modal-body input, #modal-body select"); if (f) setTimeout(() => f.focus(), 30); }
function closeModal() { overlay.hidden = true; }
$("#modal-close").addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
const val = (id) => { const e = $("#" + id); return e ? e.value.trim() : ""; };

// ---------- forms ----------
function catOptions(type, sel) {
  return store.getCategories().filter((c) => c.type === type).map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${c.icon} ${esc(c.name)}</option>`).join("");
}
function transactionForm(t = {}) {
  const type = t.type || "expense";
  openModal(t.id ? "Edit transaction" : "Add transaction", `
    <div class="seg" id="f-type">
      <button class="seg-btn ${type === "expense" ? "on" : ""}" data-type="expense">− Expense</button>
      <button class="seg-btn ${type === "income" ? "on" : ""}" data-type="income">+ Income</button>
    </div>
    <label class="field"><span>Amount</span><input id="f-amount" type="number" min="0" step="0.01" value="${t.amount || ""}" placeholder="0.00" /></label>
    <label class="field"><span>Category</span><select id="f-cat">${catOptions(type, t.categoryId)}</select></label>
    <div class="row2">
      <label class="field"><span>Date</span><input id="f-date" type="date" value="${t.date || store.todayISO()}" /></label>
      <label class="field"><span>Note</span><input id="f-note" value="${esc(t.note || "")}" placeholder="optional" /></label>
    </div>
    <div class="modal-actions">
      ${t.id ? `<button class="btn btn-danger" id="f-del">Delete</button>` : ""}
      <button class="btn btn-primary" id="f-save">Save</button>
    </div>`);
  let curType = type;
  $("#f-type").addEventListener("click", (e) => {
    const b = e.target.closest("[data-type]"); if (!b) return;
    curType = b.dataset.type;
    $("#f-type").querySelectorAll(".seg-btn").forEach((x) => x.classList.toggle("on", x.dataset.type === curType));
    $("#f-cat").innerHTML = catOptions(curType);
  });
  $("#f-save").addEventListener("click", () => {
    const amount = parseFloat(val("f-amount"));
    if (!(amount > 0)) { toast("Enter an amount greater than 0", "err"); return; }
    if (!val("f-cat")) { toast("Pick a category", "err"); return; }
    const data = { type: curType, amount, categoryId: val("f-cat"), date: val("f-date") || store.todayISO(), note: val("f-note") };
    if (t.id) { store.updateTransaction(t.id, data); toast("Transaction updated"); }
    else { store.addTransaction(data); toast("Transaction added"); }
    closeModal();
  });
  if (t.id) $("#f-del").addEventListener("click", () => { store.deleteTransaction(t.id); toast("Deleted"); closeModal(); });
}

function categoryForm(c = {}) {
  const type = c.type || "expense";
  openModal(c.id ? "Edit category" : "Add category", `
    <label class="field"><span>Name</span><input id="c-name" value="${esc(c.name || "")}" placeholder="e.g. Subscriptions" /></label>
    <div class="row2">
      <label class="field"><span>Type</span><select id="c-type"><option value="expense" ${type === "expense" ? "selected" : ""}>Expense</option><option value="income" ${type === "income" ? "selected" : ""}>Income</option></select></label>
      <label class="field"><span>Icon (emoji)</span><input id="c-icon" value="${esc(c.icon || "📦")}" maxlength="2" /></label>
    </div>
    <label class="field"><span>Color</span><input id="c-color" type="color" value="${c.color || "#64748b"}" /></label>
    <div class="modal-actions">
      ${c.id ? `<button class="btn btn-danger" id="c-del">Delete</button>` : ""}
      <button class="btn btn-primary" id="c-save">Save</button>
    </div>`);
  $("#c-save").addEventListener("click", () => {
    const name = val("c-name"); if (!name) { toast("Name required", "err"); return; }
    const data = { name, type: val("c-type"), icon: val("c-icon") || "📦", color: $("#c-color").value };
    if (c.id) { store.updateCategory(c.id, data); toast("Category updated"); }
    else { store.addCategory(data); toast("Category added"); }
    closeModal();
  });
  if (c.id) $("#c-del").addEventListener("click", () => {
    if (confirm("Delete this category? Existing transactions keep their record but show as Uncategorized.")) { store.deleteCategory(c.id); toast("Category deleted"); closeModal(); }
  });
}

// ---------- empty ----------
const empty = (icon, title, msg, btns = "") => `<div class="empty"><div class="empty-ic">${icon}</div><h3>${title}</h3><p>${msg}</p>${btns}</div>`;

// ---------- views ----------
function vDashboard() {
  if (!store.getTransactions().length) {
    return empty("💰", "Welcome to MoneyMap", "Track income, expenses, and budgets — privately, in your browser. Nothing is uploaded.",
      `<div class="empty-actions"><button class="btn btn-primary" data-act="sample">✨ Load sample data</button><button class="btn btn-ghost" data-act="add">+ Add a transaction</button></div>`);
  }
  const tot = store.monthTotals(month);
  const bal = store.allTimeBalance();
  const savRate = tot.income > 0 ? Math.round((tot.net / tot.income) * 100) : 0;
  const spend = store.spendByCategory(month);
  const segs = Object.entries(spend).map(([id, v]) => ({ label: `${catOf(id).name}: ${fmt(v)}`, value: v, color: catOf(id).color })).sort((a, b) => b.value - a.value);
  const top = segs.slice(0, 6);
  const bars = lastMonths(month, 6).map((ym) => { const t = store.monthTotals(ym); return { label: monthLabel(ym).slice(0, 3), income: t.income, expense: t.expense }; });
  const recent = [...store.getTransactions()].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt).slice(0, 6);

  return `
    <div class="grid stats">
      <div class="card stat"><span class="stat-k">Balance (all time)</span><b class="${bal < 0 ? "neg" : "pos"}">${fmt(bal)}</b></div>
      <div class="card stat"><span class="stat-k">Income · ${monthLabel(month).split(" ")[0]}</span><b class="pos">${fmt(tot.income)}</b></div>
      <div class="card stat"><span class="stat-k">Expenses · ${monthLabel(month).split(" ")[0]}</span><b class="neg">${fmt(tot.expense)}</b></div>
      <div class="card stat"><span class="stat-k">Savings rate</span><b class="${savRate < 0 ? "neg" : "pos"}">${savRate}%</b></div>
    </div>
    <div class="grid two">
      <div class="card">
        <div class="card-head"><h2>Spending by category</h2></div>
        ${segs.length ? `<div class="donut-row">${donut(top)}<ul class="legend">${top.map((s) => `<li><i style="background:${s.color}"></i>${esc(s.label)}</li>`).join("")}</ul></div>` : `<p class="muted-text">No expenses this month.</p>`}
      </div>
      <div class="card">
        <div class="card-head"><h2>Income vs expense · 6 months</h2></div>
        ${groupedBars(bars, fmt)}
        <div class="bars-legend"><span><i style="background:var(--ok)"></i>Income</span><span><i style="background:var(--danger)"></i>Expense</span></div>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Recent transactions</h2><button class="link-btn" data-route="transactions">View all</button></div>
      <ul class="tx-list">${recent.map(txRow).join("")}</ul>
    </div>`;
}

function txRow(t) {
  const c = catOf(t.categoryId);
  const inc = t.type === "income";
  return `<li class="tx" data-id="${t.id}">
    <span class="tx-ic" style="background:${c.color}22;color:${c.color}">${c.icon}</span>
    <div class="tx-main"><b>${esc(c.name)}</b><small>${t.note ? esc(t.note) + " · " : ""}${t.date}</small></div>
    <span class="tx-amt ${inc ? "pos" : "neg"}">${inc ? "+" : "−"}${fmt(t.amount).replace("−", "")}</span>
    <button class="icon-btn sm" data-act="edit" title="Edit">✏️</button>
  </li>`;
}

function vTransactions() {
  const all = store.inMonth(month);
  if (!store.getTransactions().length) return empty("💸", "No transactions yet", "Add your first income or expense to get started.", `<button class="btn btn-primary" data-act="add">+ Add transaction</button>`);
  let list = all.filter((t) => {
    if (filters.type !== "all" && t.type !== filters.type) return false;
    if (filters.category !== "all" && t.categoryId !== filters.category) return false;
    if (filters.search && !((t.note || "") + catOf(t.categoryId).name).toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const catOpts = store.getCategories().map((c) => `<option value="${c.id}" ${filters.category === c.id ? "selected" : ""}>${c.icon} ${esc(c.name)}</option>`).join("");
  return `
    <div class="toolbar">
      <input class="search" id="tx-search" type="search" placeholder="🔎 Search notes & categories…" value="${esc(filters.search)}" />
      <select id="tx-type" class="select">
        <option value="all" ${filters.type === "all" ? "selected" : ""}>All</option>
        <option value="income" ${filters.type === "income" ? "selected" : ""}>Income</option>
        <option value="expense" ${filters.type === "expense" ? "selected" : ""}>Expense</option>
      </select>
      <select id="tx-cat" class="select"><option value="all">All categories</option>${catOpts}</select>
    </div>
    ${list.length ? `<ul class="tx-list big">${list.map(txRow).join("")}</ul>` : empty("🔍", "No matches", "Try different filters or another month.")}`;
}

function vBudgets() {
  const expCats = store.getCategories().filter((c) => c.type === "expense");
  const spend = store.spendByCategory(month);
  const budgets = store.getBudgets();
  const totalBudget = Object.values(budgets).reduce((a, b) => a + b, 0);
  const totalSpent = store.monthTotals(month).expense;
  return `
    <div class="card budget-summary">
      <div><span class="stat-k">Budgeted</span><b>${fmt(totalBudget)}</b></div>
      <div><span class="stat-k">Spent · ${monthLabel(month).split(" ")[0]}</span><b class="${totalSpent > totalBudget && totalBudget ? "neg" : ""}">${fmt(totalSpent)}</b></div>
      <div><span class="stat-k">Remaining</span><b class="${totalBudget - totalSpent < 0 ? "neg" : "pos"}">${fmt(totalBudget - totalSpent)}</b></div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Monthly budgets</h2><span class="muted-text">Set a limit per category</span></div>
      <div class="budget-list">
        ${expCats.map((c) => {
          const b = budgets[c.id] || 0, s = spend[c.id] || 0;
          const pct = b ? Math.min(100, Math.round((s / b) * 100)) : 0;
          const over = b && s > b;
          return `<div class="budget-row" data-id="${c.id}">
            <span class="tx-ic" style="background:${c.color}22;color:${c.color}">${c.icon}</span>
            <div class="budget-main">
              <div class="budget-top"><b>${esc(c.name)}</b><span class="${over ? "neg" : "muted-text"}">${fmt(s)} ${b ? "/ " + fmt(b) : ""}</span></div>
              <div class="progress ${over ? "over" : ""}"><span style="width:${b ? pct : 0}%"></span></div>
            </div>
            <input class="budget-input" type="number" min="0" placeholder="set" value="${b || ""}" data-budget="${c.id}" aria-label="Budget for ${esc(c.name)}" />
          </div>`;
        }).join("")}
      </div>
    </div>`;
}

function vSettings() {
  const s = store.getSettings();
  const currencies = [["₹", "INR"], ["$", "USD"], ["€", "EUR"], ["£", "GBP"], ["¥", "JPY"], ["₩", "KRW"], ["A$", "AUD"], ["C$", "CAD"], ["﷼", "SAR"], ["₽", "RUB"]];
  return `
    <div class="card">
      <div class="card-head"><h2>Preferences</h2></div>
      <label class="field inline"><span>Currency</span>
        <select id="set-cur" class="select">${currencies.map(([sym, code]) => `<option value="${sym}|${code}" ${s.currency === sym ? "selected" : ""}>${sym} · ${code}</option>`).join("")}</select>
      </label>
    </div>
    <div class="card">
      <div class="card-head"><h2>Categories</h2><button class="btn btn-ghost sm" data-act="add-cat">+ Add category</button></div>
      <div class="cat-grid">
        ${store.getCategories().map((c) => `<button class="cat-chip" data-cat="${c.id}" style="--c:${c.color}"><span>${c.icon}</span> ${esc(c.name)} <small>${c.type}</small></button>`).join("")}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Your data</h2></div>
      <p class="muted-text">Everything is stored only in this browser. Export regularly to back up.</p>
      <div class="row gap wrap" style="margin-top:12px">
        <button class="btn" data-act="export">⬇ Export JSON</button>
        <button class="btn" data-act="import">⬆ Import JSON</button>
        <input type="file" id="import-file" accept="application/json" hidden />
        <button class="btn btn-danger" data-act="reset">Reset all data</button>
      </div>
    </div>`;
}

// ---------- router ----------
const ROUTES = { dashboard: { t: "Dashboard", v: vDashboard }, transactions: { t: "Transactions", v: vTransactions }, budgets: { t: "Budgets", v: vBudgets }, settings: { t: "Settings", v: vSettings } };
function render() {
  const r = ROUTES[route];
  $("#topbar-title").textContent = r.t;
  $("#view").innerHTML = r.v();
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.route === route));
  // post-render wiring
  if (route === "transactions") {
    const s = $("#tx-search"); if (s) s.addEventListener("input", (e) => { filters.search = e.target.value; const p = s.selectionStart; render(); const n = $("#tx-search"); n.focus(); n.setSelectionRange(p, p); });
    $("#tx-type")?.addEventListener("change", (e) => { filters.type = e.target.value; render(); });
    $("#tx-cat")?.addEventListener("change", (e) => { filters.category = e.target.value; render(); });
  }
  if (route === "settings") {
    $("#set-cur")?.addEventListener("change", (e) => { const [sym, code] = e.target.value.split("|"); store.updateSettings({ currency: sym, currencyCode: code }); toast("Currency updated"); });
    $("#import-file")?.addEventListener("change", importFile);
  }
}
function go(r) { if (ROUTES[r]) { route = r; $("#sidebar").classList.remove("open"); render(); } }

// ---------- delegation ----------
$("#view").addEventListener("click", (e) => {
  const t = e.target.closest("[data-act],[data-route]"); if (!t) return;
  if (t.dataset.route) return go(t.dataset.route);
  const id = t.closest("[data-id]")?.dataset.id;
  const A = {
    sample: () => { store.loadSample(); toast("Sample data loaded"); },
    add: () => transactionForm(),
    edit: () => transactionForm(store.getTransactions().find((x) => x.id === id)),
    "add-cat": () => categoryForm(),
    export: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([store.exportJSON()], { type: "application/json" })); a.download = `moneymap-backup-${store.todayISO()}.json`; a.click(); URL.revokeObjectURL(a.href); toast("Data exported"); },
    import: () => $("#import-file").click(),
    reset: () => { if (confirm("Erase ALL MoneyMap data on this device? This cannot be undone.")) { store.resetAll(); toast("All data reset"); } },
  };
  if (A[t.dataset.act]) A[t.dataset.act]();
});
$("#view").addEventListener("change", (e) => {
  const b = e.target.closest("[data-budget]");
  if (b) { store.setBudget(b.dataset.budget, parseFloat(b.value) || 0); toast("Budget saved"); }
});
$("#view").addEventListener("click", (e) => {
  const cc = e.target.closest("[data-cat]"); if (cc) categoryForm(store.getCategory(cc.dataset.cat));
});
function importFile(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { store.importJSON(r.result); toast("Data imported"); } catch { toast("Couldn't read that file", "err"); } e.target.value = ""; };
  r.readAsText(f);
}

// ---------- top controls ----------
document.querySelectorAll(".nav-item").forEach((b) => b.addEventListener("click", () => go(b.dataset.route)));
$("#btn-add").addEventListener("click", () => transactionForm());
$("#btn-menu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
const monthInput = $("#month");
monthInput.value = month;
monthInput.addEventListener("change", (e) => { month = e.target.value || store.thisMonth(); render(); });

// ---------- theme ----------
function initTheme() {
  const saved = store.getSettings().theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  setTheme(saved);
  $("#btn-theme").addEventListener("click", () => setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"));
}
function setTheme(t) { document.documentElement.setAttribute("data-theme", t); $("#btn-theme").textContent = t === "dark" ? "🌙" : "☀️"; store.updateSettings({ theme: t }); }

// ---------- footer ----------
function renderFooter() {
  const socials = {
    LinkedIn: "https://in.linkedin.com/in/aashana1012", GitHub: "https://github.com/aashishbharti04",
    YouTube: "https://www.youtube.com/@CodeWithAsur", Instagram: "https://www.instagram.com/asurwave1012",
    Email: "mailto:aashish@marketdoctorsonline.com",
  };
  const ICON = {
    LinkedIn: '<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/>',
    GitHub: '<path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.1-.12-.3-.52-1.46.11-3.05 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.83 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.59.23 2.75.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/>',
    YouTube: '<path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/>',
    Instagram: '<path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.38C1.35 2.67.94 3.34.63 4.14.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.8.72 1.47 1.38 2.13.66.66 1.33 1.07 2.12 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.12A5.9 5.9 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.41-10.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z"/>',
    Email: '<path d="M22 4H2C.9 4 0 4.9 0 6v12c0 1.1.9 2 2 2h20c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-10 6.25L2 8V6l10 6.25L22 6v2Z"/>',
  };
  const icons = Object.entries(socials).map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${k}" title="${k}"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">${ICON[k]}</svg></a>`).join("");
  $("#footer").innerHTML = `
    <div class="footer-inner">
      <span>💰 <b>MoneyMap</b> · private personal finance · 100% on-device — nothing leaves your browser</span>
      <span class="foot-socials">${icons}</span>
    </div>
    <div class="footer-bottom">© ${new Date().getFullYear()} MoneyMap. All rights reserved. · Open source — free for educational, learning &amp; community contributions.</div>`;
}

// ---------- boot ----------
store.subscribe(() => render());
initTheme(); renderFooter(); render();
