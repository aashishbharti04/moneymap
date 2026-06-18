/* MoneyMap data layer — local-first persistence (localStorage).
 * Single source of truth: settings, categories, transactions, budgets. No backend. */

const KEY = "moneymap:v1";

export const DEFAULT_CATEGORIES = [
  // income
  { id: "salary", name: "Salary", type: "income", icon: "💼", color: "#22c55e" },
  { id: "business", name: "Business", type: "income", icon: "🏢", color: "#10b981" },
  { id: "gifts", name: "Gifts", type: "income", icon: "🎁", color: "#84cc16" },
  { id: "other-income", name: "Other income", type: "income", icon: "➕", color: "#14b8a6" },
  // expense
  { id: "food", name: "Food & Dining", type: "expense", icon: "🍔", color: "#f97316" },
  { id: "groceries", name: "Groceries", type: "expense", icon: "🛒", color: "#f59e0b" },
  { id: "rent", name: "Rent & Housing", type: "expense", icon: "🏠", color: "#6366f1" },
  { id: "transport", name: "Transport", type: "expense", icon: "🚗", color: "#3b82f6" },
  { id: "bills", name: "Bills & Utilities", type: "expense", icon: "💡", color: "#eab308" },
  { id: "shopping", name: "Shopping", type: "expense", icon: "🛍️", color: "#ec4899" },
  { id: "health", name: "Health", type: "expense", icon: "🩺", color: "#ef4444" },
  { id: "entertainment", name: "Entertainment", type: "expense", icon: "🎬", color: "#a855f7" },
  { id: "education", name: "Education", type: "expense", icon: "📚", color: "#0ea5e9" },
  { id: "travel", name: "Travel", type: "expense", icon: "✈️", color: "#06b6d4" },
  { id: "other-expense", name: "Other", type: "expense", icon: "📦", color: "#64748b" },
];

function blank() {
  return {
    settings: { currency: "₹", currencyCode: "INR", theme: "dark" },
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    transactions: [],
    budgets: {},
  };
}

let state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.categories) return { ...blank(), ...s, settings: { ...blank().settings, ...s.settings } };
  } catch { /* ignore */ }
  return blank();
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.error(e); } emit(); }

const subs = new Set();
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
function emit() { subs.forEach((fn) => fn(state)); }

let n = 0;
export function uid() { n += 1; return `${Date.now().toString(36)}${n.toString(36)}`; }
const pad = (x) => String(x).padStart(2, "0");
// Local date (not UTC) so the day/month is correct for users ahead of/behind UTC.
export function todayISO() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function thisMonth() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; }

// accessors
export const getState = () => state;
export const getSettings = () => state.settings;
export const getCategories = () => state.categories;
export const getCategory = (id) => state.categories.find((c) => c.id === id);
export const getTransactions = () => state.transactions;
export const getBudgets = () => state.budgets;

// settings
export function updateSettings(patch) { state.settings = { ...state.settings, ...patch }; persist(); }

// transactions
export function addTransaction(t) {
  state.transactions.push({ id: uid(), type: "expense", amount: 0, categoryId: "", date: todayISO(), note: "", createdAt: Date.now(), ...t });
  persist();
}
export function updateTransaction(id, patch) {
  const t = state.transactions.find((x) => x.id === id);
  if (t) { Object.assign(t, patch); persist(); }
}
export function deleteTransaction(id) { state.transactions = state.transactions.filter((t) => t.id !== id); persist(); }

// categories
export function addCategory(c) { state.categories.push({ id: uid(), icon: "📦", color: "#64748b", ...c }); persist(); }
export function updateCategory(id, patch) { const c = getCategory(id); if (c) { Object.assign(c, patch); persist(); } }
export function deleteCategory(id) {
  state.categories = state.categories.filter((c) => c.id !== id);
  delete state.budgets[id];
  persist();
}

// budgets
export function setBudget(categoryId, amount) {
  if (amount > 0) state.budgets[categoryId] = amount; else delete state.budgets[categoryId];
  persist();
}

// import / export / reset
export function exportJSON() { return JSON.stringify(state, null, 2); }
export function importJSON(text) {
  const p = JSON.parse(text);
  if (!p || !p.categories) throw new Error("Invalid backup file");
  state = { ...blank(), ...p, settings: { ...blank().settings, ...p.settings } };
  persist();
}
export function resetAll() { state = blank(); persist(); }

// ---------- derived helpers ----------
export function inMonth(month) { return state.transactions.filter((t) => t.date.startsWith(month)); }
export function monthTotals(month) {
  let income = 0, expense = 0;
  for (const t of inMonth(month)) { if (t.type === "income") income += +t.amount; else expense += +t.amount; }
  return { income, expense, net: income - expense };
}
export function allTimeBalance() {
  return state.transactions.reduce((b, t) => b + (t.type === "income" ? +t.amount : -+t.amount), 0);
}
export function spendByCategory(month) {
  const map = {};
  for (const t of inMonth(month)) if (t.type === "expense") map[t.categoryId] = (map[t.categoryId] || 0) + +t.amount;
  return map;
}

export function loadSample() {
  state = blank();
  const d = new Date();
  const iso = (y, m, day) => `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const y = d.getFullYear(), m = d.getMonth() + 1;
  const pm = m === 1 ? 12 : m - 1, py = m === 1 ? y - 1 : y;
  const add = (type, amount, categoryId, day, note, mo = m, yr = y) =>
    state.transactions.push({ id: uid(), type, amount, categoryId, date: iso(yr, mo, day), note, createdAt: Date.now() });
  add("income", 85000, "salary", 1, "Monthly salary");
  add("income", 12000, "business", 8, "Freelance project");
  add("expense", 18000, "rent", 2, "Apartment rent");
  add("expense", 6400, "groceries", 4, "Weekly groceries");
  add("expense", 3200, "food", 6, "Dinner out");
  add("expense", 2100, "transport", 7, "Fuel + cab");
  add("expense", 1800, "bills", 9, "Electricity + internet");
  add("expense", 4500, "shopping", 11, "Clothes");
  add("expense", 2600, "entertainment", 13, "Movies + streaming");
  add("expense", 1500, "health", 15, "Pharmacy");
  add("income", 85000, "salary", 1, "Monthly salary", pm, py);
  add("expense", 18000, "rent", 2, "Apartment rent", pm, py);
  add("expense", 7200, "groceries", 5, "Groceries", pm, py);
  add("expense", 5400, "food", 9, "Dining", pm, py);
  add("expense", 3000, "travel", 18, "Weekend trip", pm, py);
  state.budgets = { food: 6000, groceries: 7000, transport: 3000, shopping: 4000, entertainment: 3000, bills: 2500 };
  persist();
}
