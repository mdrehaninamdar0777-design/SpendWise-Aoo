/**
 * SpendWise — Expense Tracker
 * script.js | Vanilla JS + LocalStorage
 */

'use strict';

/* ── Firebase auth bridge (classic script global) ── */
/* Provided by firebase-auth.js via window.SpendWiseAuth.
   This script is now an ES module so it can be imported by index.html. */

// Re-export SpendWiseAuth for inline onclick handlers
import { observeAuth as _observeAuth, logout as _logout, changeDisplayName as _changeDisplayName, getCurrentUser as _getCurrentUser } from './firebase-auth.js';
window.SpendWiseAuth = {
  observeAuth: _observeAuth,
  logout: _logout,
  changeDisplayName: _changeDisplayName,
  getCurrentUser: _getCurrentUser,
};

const KEYS = {
  THEME:   'sw_theme',
};

/* User-specific storage keys keyed on Firebase UID (never on email). */
function getCurrentUid() {
  return window.SpendWiseAuth && window.SpendWiseAuth.getCurrentUser()
    ? window.SpendWiseAuth.getCurrentUser().uid
    : null;
}

function authReady() {
  return window.SpendWiseAuth && window.SpendWiseAuth.getCurrentUser() !== undefined;
}

/* ── SVG Icon System (Lucide-style, trusted static markup only) ── */

function svgIcon(paths, size = 16) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const ICON_PATHS = {
  /* UI icons */
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  alertOctagon: '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  trendUp: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  trendDown: '<polyline points="22 17 13.5 9.5 8.5 14.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01"/><path d="M18 12h.01"/>',
  barChart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  clipboardList: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  /* Category icons */
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  laptop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
  chartLine: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M8 10h.01"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 14h.01"/><path d="M16 14h.01"/><path d="M12 14h.01"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  shoppingBag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  lightbulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  pill: '<path d="m10.5 20.5 10-10a5 5 0 0 0-7-7l-10 10a5 5 0 0 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16"/><path d="M17 4v16"/><path d="M2 9h5"/><path d="M2 15h5"/><path d="M17 9h5"/><path d="M17 15h5"/>',
  bookOpen: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
};

/* Category → icon key. Keys match stored category identifiers exactly. */
const CATEGORY_ICON_MAP = {
  'Salary':         'briefcase',
  'Freelance':      'laptop',
  'Investment':     'chartLine',
  'Business':       'building',
  'Gift':           'gift',
  'Other Income':   'banknote',
  'Food & Dining':  'utensils',
  'Transport':      'car',
  'Shopping':       'shoppingBag',
  'Utilities':      'lightbulb',
  'Housing':        'home',
  'Healthcare':     'pill',
  'Entertainment':  'film',
  'Education':      'bookOpen',
  'Travel':         'plane',
  'Subscriptions':  'smartphone',
  'Personal Care':  'sparkle',
  'Other Expense':  'wallet',
};

/* Returns an inline SVG for a category; falls back by transaction type. */
function catIcon(category, type = 'expense', size = 16) {
  const key = CATEGORY_ICON_MAP[category] || (type === 'income' ? 'banknote' : 'wallet');
  return svgIcon(ICON_PATHS[key], size);
}

let _toastTimer = null;
const _animState = {};

/* ── Helpers ── */

function fmt(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function escHtml(str) {
  if (str === null || str === undefined || str === '') return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidDateStr(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() + 1 === m && dt.getDate() === d;
}

/* ── Theme ── */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(KEYS.THEME, theme);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.innerHTML = svgIcon(theme === 'dark' ? ICON_PATHS.sun : ICON_PATHS.moon, 20);
}

function initTheme() {
  // Apply the user's saved preference (or default to light)
  applyTheme(localStorage.getItem(KEYS.THEME) || 'light');

  // Set up click handler — only attach once
  const btn = document.getElementById('themeToggle');
  if (btn && !btn.dataset.themeListener) {
    btn.dataset.themeListener = 'true';
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }
}

/* ── Session / Auth ── */

function requireAuth() {
  /* index.html now gated by onAuthStateChanged in firebase-auth observer.
     This legacy guard stays for direct navigation safety. */
  const uid = getCurrentUid();
  if (!uid) { window.location.href = 'login.html'; return null; }
  return window.SpendWiseAuth.getCurrentUser();
}

function logout() {
  window.SpendWiseAuth.logout().then(() => {
    window.location.href = 'login.html';
  }).catch(() => {
    window.location.href = 'login.html';
  });
}

/* ── Per-User Storage ── */

function getCurrentUser() {
  /* Return a user object shaped like the old session for compatibility:
     { email, name, uid }. Falls back to null before Firebase auth. */
  const user = window.SpendWiseAuth && window.SpendWiseAuth.getCurrentUser();
  if (!user) return null;
  return { email: user.email || '', name: user.displayName || user.email || 'User', uid: user.uid };
}

/* Storage keys keyed on Firebase UID for user-specific data isolation. */
const txKey     = () => { const u = getCurrentUid(); return u ? `transactions_${u}` : null; };
const budgetKey = () => { const u = getCurrentUid(); return u ? `sw_budget_${u}` : null; };

function getTransactions() {
  const key = txKey();
  if (!key) return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed.filter(t => t && typeof t === 'object') : [];
  } catch {
    return [];
  }
}

function saveTransactions(txns) {
  const key = txKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(txns));
}

function addTransaction(tx) {
  const txns = getTransactions();
  txns.unshift(tx);
  saveTransactions(txns);
}

function deleteTransaction(id) {
  saveTransactions(getTransactions().filter(t => t.id !== id));
}

function updateTransaction(id, patch) {
  saveTransactions(
    getTransactions().map(t => t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t)
  );
}

function getBudget() {
  const key = budgetKey();
  if (!key) return null;
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  const val = parseFloat(raw);
  return Number.isFinite(val) && val > 0 ? val : null;
}

function saveBudget(val) {
  const key = budgetKey();
  if (!key) return;
  localStorage.setItem(key, String(val));
}

/* ── Toast ── */

function showToast(msg, type = 'success') {
  const toast     = document.getElementById('toast');
  const toastMsg  = document.getElementById('toastMsg');
  const toastIcon = document.getElementById('toastIcon');
  if (!toast) return;
  const icons = { success: ICON_PATHS.checkCircle, error: ICON_PATHS.xCircle, warn: ICON_PATHS.alertTriangle };
  toastIcon.innerHTML = svgIcon(icons[type] || ICON_PATHS.info, 18);
  toastMsg.textContent  = msg;
  toast.className = `toast ${type} show`;
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ── Summary Calculation ── */

function calcSummary(txns) {
  const today = todayStr();
  const month = getMonthStr();
  let income = 0, expense = 0, todayExp = 0, monthExp = 0;

  txns.forEach(t => {
    if (t.type === 'income') {
      income += t.amount;
    } else {
      expense += t.amount;
      if (t.date === today)         todayExp += t.amount;
      if (t.date.startsWith(month)) monthExp += t.amount;
    }
  });

  return { income, expense, balance: income - expense, todayExp, monthExp };
}

/* ── Animated Counter ── */

function animateValue(id, targetAmt) {
  const el = document.getElementById(id);
  if (!el) return;
  if (_animState[id]) cancelAnimationFrame(_animState[id]);

  const startAmt  = parseFloat(el.dataset.current || '0');
  const startTime = performance.now();
  const duration  = 500;

  function step(now) {
    const elapsed = Math.min(now - startTime, duration);
    const eased   = 1 - Math.pow(1 - elapsed / duration, 3);
    el.textContent = fmt(startAmt + (targetAmt - startAmt) * eased);
    if (elapsed < duration) {
      _animState[id] = requestAnimationFrame(step);
    } else {
      el.textContent     = fmt(targetAmt);
      el.dataset.current = targetAmt;
    }
  }
  _animState[id] = requestAnimationFrame(step);
}

function setTrend(id, current, previous, invert = false) {
  const el = document.getElementById(id);
  if (!el) return;
  if (previous === 0) { el.textContent = ''; el.className = 'card-trend'; return; }
  const pctChange = ((current - previous) / Math.abs(previous)) * 100;
  const isUp  = pctChange > 0;
  const isGood = invert ? !isUp : isUp;
  el.className   = `card-trend trend-${isGood ? 'up' : 'down'}`;
  el.innerHTML   = `${svgIcon(isUp ? ICON_PATHS.trendUp : ICON_PATHS.trendDown, 12)} ${Math.abs(pctChange).toFixed(0)}%`;
}

/* ── Render Summary Cards ── */

function renderSummary(txns) {
  const { income, expense, balance, todayExp, monthExp } = calcSummary(txns);
  const budget = getBudget();

  animateValue('totalBalance', balance);
  animateValue('totalIncome',  income);
  animateValue('totalExpense', expense);
  animateValue('todayExpense', todayExp);
  setText('monthlyExpenseSub', `This month: ${fmt(monthExp)}`);

  const incomeCount  = txns.filter(t => t.type === 'income').length;
  const expenseCount = txns.filter(t => t.type === 'expense').length;
  setText('incomeCountSub',  `${incomeCount} transaction${incomeCount !== 1 ? 's' : ''}`);
  setText('expenseCountSub', `${expenseCount} transaction${expenseCount !== 1 ? 's' : ''}`);

  // month-over-month trend
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  const lastMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const curMonth  = getMonthStr();
  let lastInc = 0, lastExp = 0, curInc = 0, curExp = 0;

  txns.forEach(t => {
    if (t.date.startsWith(lastMonth)) t.type === 'income' ? (lastInc += t.amount) : (lastExp += t.amount);
    if (t.date.startsWith(curMonth))  t.type === 'income' ? (curInc  += t.amount) : (curExp  += t.amount);
  });

  setTrend('trendIncome',  curInc, lastInc);
  setTrend('trendExpense', curExp, lastExp, true);
  setTrend('trendBalance', curInc - curExp, lastInc - lastExp);

  // budget card
  if (budget) {
    setText('budgetCardVal', fmt(budget));
    const pct = Math.min((monthExp / budget) * 100, 100);
    const bar = document.getElementById('budgetCardBar');
    if (bar) {
      bar.style.width = pct + '%';
      bar.className   = 'budget-bar-fill ' + (pct >= 100 ? 'over' : pct >= 80 ? 'warn' : '');
    }
    setText('budgetCardSub', `${Math.round((monthExp / budget) * 100)}% used (${fmt(monthExp)} / ${fmt(budget)})`);
  } else {
    setText('budgetCardVal', 'Not Set');
    setText('budgetCardSub', 'Set a budget below');
  }
}

/* ── Render Transactions ── */

function applyFilters(txns) {
  const search  = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  const typeF   = document.getElementById('filterType')?.value    || 'all';
  const catF    = document.getElementById('filterCategory')?.value || 'all';
  const periodF = document.getElementById('filterPeriod')?.value  || 'all';
  const sortF   = document.getElementById('filterSort')?.value    || 'newest';
  const today   = todayStr();
  const month   = getMonthStr();
  const year    = new Date().getFullYear().toString();

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const weekStartStr = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`;

  const filtered = txns.filter(t => {
    if (typeF !== 'all'   && t.type !== typeF)             return false;
    if (catF  !== 'all'   && t.category !== catF)          return false;
    if (periodF === 'today' && t.date !== today)           return false;
    if (periodF === 'week'  && t.date < weekStartStr)      return false;
    if (periodF === 'month' && !t.date.startsWith(month))  return false;
    if (periodF === 'year'  && !t.date.startsWith(year))   return false;
    if (search && !t.description?.toLowerCase().includes(search)
               && !t.category?.toLowerCase().includes(search)) return false;
    return true;
  });

  const sortFns = {
    newest:  (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    oldest:  (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt),
    highest: (a, b) => b.amount - a.amount,
    lowest:  (a, b) => a.amount - b.amount,
  };
  filtered.sort(sortFns[sortF] || sortFns.newest);
  return filtered;
}

function renderTransactions() {
  const txns      = getTransactions();
  const filtered  = applyFilters(txns);
  const container = document.getElementById('transactionList');
  if (!container) return;

  setText('txCountBadge', String(filtered.length));

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${svgIcon(ICON_PATHS.wallet, 28)}</div>
        <p>${txns.length === 0 ? 'No transactions yet.' : 'No results match your filters.'}</p>
        <small>${txns.length === 0 ? 'Add your first transaction from the Dashboard!' : 'Try adjusting your search or filters.'}</small>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map((t, i) => {
    const safeType = t.type === 'income' ? 'income' : 'expense';
    const safeId   = escHtml(t.id);
    const icon     = catIcon(t.category, safeType, 18);
    const sign     = safeType === 'income' ? '+' : '-';
    return `
      <div class="transaction-item" style="animation-delay:${i * 0.04}s" data-id="${safeId}">
        <div class="t-icon ${safeType}">${icon}</div>
        <div class="t-info">
          <div class="t-desc">${escHtml(t.description || t.category)}</div>
          <div class="t-meta">
            <span class="t-category-badge">${escHtml(t.category)}</span>
            <span class="t-date">${svgIcon(ICON_PATHS.calendar, 12)} ${escHtml(fmtDate(t.date))}</span>
            <span style="text-transform:capitalize; color:${safeType === 'income' ? 'var(--green)' : 'var(--red)'}; font-weight:600; font-size:11px;">${safeType}</span>
          </div>
        </div>
        <span class="t-amount ${safeType}">${sign}${fmt(t.amount)}</span>
        <div class="t-actions">
          <button type="button" class="t-edit"   title="Edit" aria-label="Edit transaction">${svgIcon(ICON_PATHS.pencil, 15)}</button>
          <button type="button" class="t-delete" title="Delete" aria-label="Delete transaction">${svgIcon(ICON_PATHS.trash, 15)}</button>
        </div>
      </div>`;
  }).join('');
}

/* ── Budget UI ── */

function renderBudget() {
  const budget = getBudget();
  const input  = document.getElementById('budgetInput');
  const visual = document.getElementById('budgetVisual');
  const status = document.getElementById('budgetStatus');
  if (!status) return;

  if (!budget) {
    if (visual) visual.style.display = 'none';
    status.className = 'budget-status';
    return;
  }

  if (input) input.value = budget;
  const { monthExp } = calcSummary(getTransactions());
  const pct = (monthExp / budget) * 100;
  const remaining = budget - monthExp;

  if (visual) {
    visual.style.display = 'block';
    const fill = document.getElementById('budgetFill');
    if (fill) {
      fill.style.width = Math.min(pct, 100) + '%';
      fill.className   = 'budget-visual-fill ' + (pct >= 100 ? 'over' : pct >= 80 ? 'warn' : '');
    }
    setText('budgetSpentLabel', fmt(monthExp));
    setText('budgetPctLabel',   Math.round(pct) + '%');
    setText('budgetTotalLabel', fmt(budget));
  }

  if (pct >= 100) {
    status.className = 'budget-status show over';
    status.innerHTML = `${svgIcon(ICON_PATHS.alertOctagon, 16)} Budget exceeded by ${fmt(monthExp - budget)}! Consider reviewing expenses.`;
  } else if (pct >= 80) {
    status.className = 'budget-status show warn';
    status.innerHTML = `${svgIcon(ICON_PATHS.alertTriangle, 16)} ${Math.round(pct)}% used. Only ${fmt(remaining)} remaining this month.`;
  } else {
    status.className = 'budget-status show safe';
    status.innerHTML = `${svgIcon(ICON_PATHS.checkCircle, 16)} On track! ${fmt(remaining)} remaining (${Math.round(100 - pct)}% left).`;
  }
}

/* ── Insights ── */

function renderInsights() {
  const container = document.getElementById('insightsContainer');
  if (!container) return;

  const txns = getTransactions().filter(t => t.type === 'expense');
  if (txns.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding:20px 0;">
        <div class="empty-icon" style="font-size:32px;">${svgIcon(ICON_PATHS.barChart, 32)}</div>
        <p style="font-size:13px;">No expense data yet.</p>
      </div>`;
    return;
  }

  const catMap = txns.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  const total  = sorted.reduce((s, [, v]) => s + v, 0);
  const top    = sorted[0];

  const topHTML = top ? `
    <div class="insight-top">
      <span>${catIcon(top[0], 'expense', 18)}</span>
      <span>Highest spend: <strong>${escHtml(top[0])}</strong> at ${fmt(top[1])} (${Math.round((top[1] / total) * 100)}%)</span>
    </div>` : '';

  const barsHTML = sorted.slice(0, 6).map(([cat, amt]) => {
    const pct = Math.round((amt / total) * 100);
    return `
      <div class="insight-item">
        <span class="insight-cat">${catIcon(cat, 'expense', 14)} ${escHtml(cat)}</span>
        <div class="insight-bar-wrap">
          <div class="insight-bar-fill" style="width:${pct}%"></div>
        </div>
        <span class="insight-pct">${pct}%</span>
      </div>`;
  }).join('');

  container.innerHTML = topHTML + `<div class="insight-list">${barsHTML}</div>`;
}

/* ── Recent Transactions ── */

function renderRecent() {
  const container = document.getElementById('recentList');
  if (!container) return;

  const recent = getTransactions().slice(0, 3);
  if (recent.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding:16px 0;">
        <div class="empty-icon" style="font-size:28px;">${svgIcon(ICON_PATHS.clipboardList, 28)}</div>
        <p style="font-size:13px;">No recent transactions.</p>
      </div>`;
    return;
  }

  container.innerHTML = recent.map(t => {
    const safeType = t.type === 'income' ? 'income' : 'expense';
    const icon     = catIcon(t.category, safeType, 18);
    const sign     = safeType === 'income' ? '+' : '-';
    return `
      <div class="recent-item">
        <div class="recent-left">
          <div class="recent-icon ${safeType}">${icon}</div>
          <div>
            <div class="recent-name">${escHtml(t.description || t.category)}</div>
            <div class="recent-date">${escHtml(fmtDate(t.date))}</div>
          </div>
        </div>
        <span class="recent-amount ${safeType}">${sign}${fmt(t.amount)}</span>
      </div>`;
  }).join('');
}

/* ── Profile ── */

function renderProfile(session) {
  const name  = session.name || session.email || 'User';
  const first = name.split(' ')[0];

  setText('profileGreeting',    `Welcome, ${first}`);
  setText('profileNameDisplay', name);
  setText('profileEmailDisplay', session.email || '');

  const avatarLg = document.getElementById('profileAvatarLg');
  if (avatarLg) avatarLg.textContent = name.charAt(0).toUpperCase();

  const nameInput = document.getElementById('profileNameInput');
  if (nameInput) nameInput.value = name;

  const txns = getTransactions();
  const { income, expense, balance } = calcSummary(txns);
  setText('statTotalTx',   String(txns.length));
  setText('statIncomeTx',  String(txns.filter(t => t.type === 'income').length));
  setText('statExpenseTx', String(txns.filter(t => t.type === 'expense').length));
  setText('statNetBalance', fmt(balance));
}

/* ── Refresh All ── */

function refreshAll() {
  const txns = getTransactions();
  renderSummary(txns);
  populateCategoryFilter();
  renderTransactions();
  renderBudget();
  renderInsights();
  renderRecent();

  // Firebase session is external; refresh profile from Firebase user
  const fbUser = window.SpendWiseAuth && window.SpendWiseAuth.getCurrentUser();
  if (fbUser) renderProfile({ name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User', email: fbUser.email, uid: fbUser.uid });
}

/* ── Tab Navigation ── */

function initTabs() {
  const tabs     = document.querySelectorAll('.tab-btn');
  const sections = document.querySelectorAll('.tab-section');

  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${target}`)?.classList.add('active');
    });
  });
}

/* ── Type Toggle (shared for add + edit forms) ── */

function setTypeToggle(type, hiddenId, incBtnId, expBtnId) {
  document.getElementById(hiddenId).value = type;
  const btnI = document.getElementById(incBtnId);
  const btnE = document.getElementById(expBtnId);
  if (!btnI || !btnE) return;
  btnI.className = type === 'income'  ? 'type-btn active-income'  : 'type-btn';
  btnE.className = type === 'expense' ? 'type-btn active-expense' : 'type-btn';
}

// module-scoped and exposed globally for onclick handlers in HTML
const setType     = (type) => setTypeToggle(type, 'txType',     'btnIncome',     'btnExpense');
const setEditType = (type) => setTypeToggle(type, 'editTxType', 'editBtnIncome', 'editBtnExpense');
window.setType     = setType;
window.setEditType = setEditType;

/* ── Add Transaction Form ── */

function initForm() {
  const dateInput = document.getElementById('txDate');
  if (dateInput) dateInput.value = todayStr();

  document.getElementById('transactionForm')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const amount   = parseFloat(document.getElementById('txAmount').value);
    const type     = document.getElementById('txType').value;
    const category = document.getElementById('txCategory').value;
    const date     = document.getElementById('txDate').value;
    const desc     = document.getElementById('txDesc').value.trim();

    if (!Number.isFinite(amount) || amount <= 0) { showToast('Please enter a valid amount.', 'error'); return; }
    if (!category)              { showToast('Please select a category.',    'error'); return; }
    if (!date)                  { showToast('Please select a date.',        'error'); return; }

    addTransaction({ id: uid(), amount, type, category, date, description: desc, createdAt: new Date().toISOString() });

    e.target.reset();
    document.getElementById('txDate').value = todayStr();
    setType('income');
    refreshAll();
    showToast(`${type === 'income' ? 'Income' : 'Expense'} of ${fmt(amount)} added!`, 'success');

    // budget warning after adding expense
    const budget = getBudget();
    if (budget && type === 'expense') {
      const { monthExp } = calcSummary(getTransactions());
      const pct = (monthExp / budget) * 100;
      if (pct >= 100)     setTimeout(() => showToast('Monthly budget exceeded!', 'error'), 3200);
      else if (pct >= 80) setTimeout(() => showToast(`Budget ${Math.round(pct)}% used — be careful!`, 'warn'), 3200);
    }
  });
}

/* ── Budget Setup ── */

function initBudget() {
  document.getElementById('setBudgetBtn')?.addEventListener('click', () => {
    const val = parseFloat(document.getElementById('budgetInput').value);
    if (!Number.isFinite(val) || val <= 0) { showToast('Please enter a valid budget amount.', 'error'); return; }
    saveBudget(val);
    renderBudget();
    renderSummary(getTransactions());
    showToast(`Budget set to ${fmt(val)}`, 'success');
  });
}

/* ── Filters ── */

function initFilters() {
  ['searchInput', 'filterType', 'filterCategory', 'filterPeriod', 'filterSort'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input',  () => { renderTransactions(); updateClearBtn(); });
    el.addEventListener('change', () => { renderTransactions(); updateClearBtn(); });
  });

  document.getElementById('clearFiltersBtn')?.addEventListener('click', () => {
    const el = (id) => document.getElementById(id);
    if (el('searchInput'))  el('searchInput').value  = '';
    if (el('filterType'))   el('filterType').value   = 'all';
    if (el('filterCategory')) el('filterCategory').value = 'all';
    if (el('filterPeriod')) el('filterPeriod').value = 'all';
    if (el('filterSort'))   el('filterSort').value   = 'newest';
    updateClearBtn();
    renderTransactions();
  });
}

function updateClearBtn() {
  const btn = document.getElementById('clearFiltersBtn');
  if (!btn) return;
  const search = document.getElementById('searchInput')?.value || '';
  const type   = document.getElementById('filterType')?.value  || 'all';
  const cat    = document.getElementById('filterCategory')?.value || 'all';
  const period = document.getElementById('filterPeriod')?.value  || 'all';
  const sort   = document.getElementById('filterSort')?.value    || 'newest';
  btn.style.display = (search || type !== 'all' || cat !== 'all' || period !== 'all' || sort !== 'newest') ? 'flex' : 'none';
}

function populateCategoryFilter() {
  const sel = document.getElementById('filterCategory');
  if (!sel) return;
  const current = sel.value;
  const cats = [...new Set(getTransactions().map(t => t.category))].sort();
  sel.innerHTML = '<option value="all">All Categories</option>' +
    cats.map(c => `<option value="${escHtml(c)}"${c === current ? ' selected' : ''}>${escHtml(c)}</option>`).join('');
}

/* ── Modals ── */

function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('open'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
}

function handleDelete(id) {
  const tx = getTransactions().find(t => t.id === id);
  if (!tx) return;
  const safeType = tx.type === 'income' ? 'income' : 'expense';
  const sign     = safeType === 'income' ? '+' : '-';

  const preview = document.getElementById('deletePreview');
  if (preview) {
    preview.innerHTML = `
      <div class="delete-tx-preview">
        <span class="delete-tx-icon ${safeType}">${catIcon(tx.category, safeType, 14)}</span>
        <div>
          <div style="font-weight:600; font-size:14px;">${escHtml(tx.description || tx.category)}</div>
          <div style="font-size:12px; color:var(--text-muted);">${escHtml(tx.category)} · ${escHtml(fmtDate(tx.date))}</div>
        </div>
        <span style="font-weight:700; color:${safeType === 'income' ? 'var(--green)' : 'var(--red)'}; margin-left:auto;">
          ${sign}${fmt(tx.amount)}
        </span>
      </div>`;
  }

  const confirmBtn = document.getElementById('deleteModalConfirm');
  if (confirmBtn) confirmBtn.dataset.pendingId = id;
  openModal('deleteModalBackdrop');
}
window.handleDelete = handleDelete;

function handleEdit(id) {
  const tx = getTransactions().find(t => t.id === id);
  if (!tx) return;
  document.getElementById('editTxId').value     = tx.id;
  document.getElementById('editAmount').value   = tx.amount;
  document.getElementById('editCategory').value = tx.category;
  document.getElementById('editDate').value     = tx.date;
  document.getElementById('editDesc').value     = tx.description || '';
  setEditType(tx.type);
  openModal('editModalBackdrop');
}
window.handleEdit = handleEdit;

function initModals() {
  // delegated edit / delete actions on transaction list (attach once)
  const txList = document.getElementById('transactionList');
  if (txList && !txList.dataset.actionListener) {
    txList.dataset.actionListener = 'true';
    txList.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.t-edit');
      if (editBtn) {
        const item = editBtn.closest('.transaction-item');
        if (item?.dataset.id) handleEdit(item.dataset.id);
        return;
      }
      const delBtn = e.target.closest('.t-delete');
      if (delBtn) {
        const item = delBtn.closest('.transaction-item');
        if (item?.dataset.id) handleDelete(item.dataset.id);
      }
    });
  }

  // close buttons
  ['editModalClose', 'editModalCancel'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => closeModal('editModalBackdrop'));
  });
  ['deleteModalClose', 'deleteModalCancel'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => closeModal('deleteModalBackdrop'));
  });

  // close on backdrop click
  ['editModalBackdrop', 'deleteModalBackdrop'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal(id);
    });
  });

  // edit form submit
  document.getElementById('editForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id       = document.getElementById('editTxId').value;
    const amount   = parseFloat(document.getElementById('editAmount').value);
    const type     = document.getElementById('editTxType').value;
    const category = document.getElementById('editCategory').value;
    const date     = document.getElementById('editDate').value;
    const desc     = document.getElementById('editDesc').value.trim();

    if (!Number.isFinite(amount) || amount <= 0) { showToast('Enter a valid amount.', 'error'); return; }
    if (!category)              { showToast('Select a category.', 'error');    return; }
    if (!date)                  { showToast('Select a date.', 'error');        return; }

    updateTransaction(id, { amount, type, category, date, description: desc });
    closeModal('editModalBackdrop');
    refreshAll();
    showToast('Transaction updated.', 'success');
  });

  // delete confirm
  document.getElementById('deleteModalConfirm')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.pendingId;
    if (!id) return;
    deleteTransaction(id);
    closeModal('deleteModalBackdrop');
    refreshAll();
    showToast('Transaction deleted.', 'warn');
  });

  // close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal('editModalBackdrop');
      closeModal('deleteModalBackdrop');
    }
  });
}

/* ── Export / Import ── */

function csvSafeCell(val) {
  let str = String(val ?? '');
  if (/^[\s]*[=+\-@\t\r\n]/.test(str)) {
    str = "'" + str;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function exportCSV() {
  const txns = getTransactions();
  if (txns.length === 0) { showToast('No transactions to export.', 'warn'); return; }

  const header = ['Date', 'Type', 'Category', 'Description', 'Amount'];
  const rows   = txns.map(t => [
    csvSafeCell(t.date),
    csvSafeCell(t.type),
    csvSafeCell(t.category),
    csvSafeCell(t.description || ''),
    t.amount.toFixed(2)
  ]);

  const csv  = [header, ...rows].map(r => r.join(',')).join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv' }), 'SpendWise_Data.csv');
  showToast(`Exported ${txns.length} transactions as CSV!`, 'success');
}

function exportJSON() {
  const txns = getTransactions();
  if (txns.length === 0) { showToast('No transactions to export.', 'warn'); return; }

  const data = { version: 1, exportedAt: new Date().toISOString(), user: getCurrentUser(), transactions: txns };
  triggerDownload(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'SpendWise_Backup.json');
  showToast(`Backup saved — ${txns.length} transactions!`, 'success');
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a   = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function handleImportFile(file) {
  if (!file) return;
  const ext    = file.name.split('.').pop().toLowerCase();
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      if (ext === 'json')     importJSON(e.target.result);
      else if (ext === 'csv') importCSV(e.target.result);
      else showToast('Unsupported file type. Use CSV or JSON.', 'error');
    } catch { showToast('Failed to read file.', 'error'); }
  };
  reader.readAsText(file);
}

function validateAndNormalizeTx(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const id = typeof raw.id === 'string' ? raw.id.trim()
    : (typeof raw.id === 'number' && Number.isFinite(raw.id)) ? String(raw.id) : '';
  if (!id || id.length > 100) return null;

  const type = raw.type === 'income' || raw.type === 'expense' ? raw.type : null;
  if (!type) return null;

  const amount = typeof raw.amount === 'number' ? raw.amount : parseFloat(raw.amount);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  if (!isValidDateStr(raw.date)) return null;

  const category = typeof raw.category === 'string' ? raw.category.trim().slice(0, 60) : '';
  if (!category) return null;

  const description = typeof raw.description === 'string' ? raw.description.trim().slice(0, 200) : '';

  const createdAt = (typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt)))
    ? raw.createdAt
    : new Date().toISOString();

  const normalized = { id, amount, type, category, date: raw.date, description, createdAt };
  if (typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))) {
    normalized.updatedAt = raw.updatedAt;
  }
  return normalized;
}

function importJSON(raw) {
  const parsed   = JSON.parse(raw);
  const incoming = Array.isArray(parsed) ? parsed
    : (parsed && typeof parsed === 'object' && Array.isArray(parsed.transactions)) ? parsed.transactions : null;

  if (!incoming) { showToast('Invalid JSON — expected transactions array.', 'error'); return; }
  if (!incoming.length) { showToast('File is empty, nothing imported.', 'warn'); return; }

  const normalized = [];
  for (let i = 0; i < incoming.length; i++) {
    const valid = validateAndNormalizeTx(incoming[i]);
    if (!valid) {
      showToast(`Invalid transaction at record #${i + 1}. Import aborted.`, 'error');
      return;
    }
    normalized.push(valid);
  }

  const existing = getTransactions();
  const seenIds  = new Set(existing.map(t => t.id));
  const toAdd    = [];
  for (const tx of normalized) {
    if (!seenIds.has(tx.id)) {
      seenIds.add(tx.id);
      toAdd.push(tx);
    }
  }

  saveTransactions([...existing, ...toAdd]);
  refreshAll();
  showToast(`Imported ${toAdd.length} transaction${toAdd.length !== 1 ? 's' : ''}!`, 'success');
}

function parseCSV(raw) {
  const text = String(raw ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (inQuotes) return { error: 'malformed', rows: [] };

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  while (rows.length > 0 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0].trim() === '') {
    rows.pop();
  }

  return { error: null, rows };
}

function importCSV(raw) {
  if (typeof raw !== 'string' || !raw.trim()) {
    showToast('CSV file appears empty.', 'warn');
    return;
  }

  const parsed = parseCSV(raw);
  if (parsed.error === 'malformed') {
    showToast('Malformed CSV structure (unclosed quote).', 'error');
    return;
  }
  if (parsed.rows.length < 2) {
    showToast('CSV file appears empty.', 'warn');
    return;
  }

  const header = parsed.rows[0].map(h => h.trim().toLowerCase());
  const expected = ['date', 'type', 'category', 'description', 'amount'];
  if (header.length < 5 || !expected.every((col, idx) => header[idx] === col)) {
    showToast('Unsupported CSV headers. Expected: Date, Type, Category, Description, Amount.', 'error');
    return;
  }

  const existing = getTransactions();
  const existingCounts = new Map();
  for (const t of existing) {
    const key = `${t.date}|${t.type}|${t.category}|${t.description || ''}|${Number(t.amount).toFixed(2)}`;
    existingCounts.set(key, (existingCounts.get(key) || 0) + 1);
  }

  let malformedRows = 0;
  let invalidDates  = 0;
  let invalidTypes  = 0;
  let invalidAmts   = 0;
  let duplicates    = 0;
  const toAdd = [];

  for (const r of parsed.rows.slice(1)) {
    if (r.length === 1 && r[0].trim() === '') continue;
    if (r.length < 5) { malformedRows++; continue; }

    const date = r[0].trim();
    if (!isValidDateStr(date)) { invalidDates++; continue; }

    const type = r[1].trim().toLowerCase();
    if (type !== 'income' && type !== 'expense') { invalidTypes++; continue; }

    const category    = r[2].trim().slice(0, 60) || (type === 'income' ? 'Other Income' : 'Other Expense');
    const description = r[3].trim().slice(0, 200);
    const amount      = parseFloat(r[4].trim());
    if (!Number.isFinite(amount) || amount <= 0) { invalidAmts++; continue; }

    const sig = `${date}|${type}|${category}|${description}|${amount.toFixed(2)}`;
    const seen = existingCounts.get(sig) || 0;
    if (seen > 0) {
      existingCounts.set(sig, seen - 1);
      duplicates++;
      continue;
    }

    toAdd.push({
      id: uid(),
      date,
      type,
      category,
      description,
      amount,
      createdAt: new Date().toISOString()
    });
  }

  if (toAdd.length === 0) {
    const totalInvalid = malformedRows + invalidDates + invalidTypes + invalidAmts;
    if (duplicates > 0 && totalInvalid === 0) {
      showToast('All transactions in this CSV already exist (duplicates skipped).', 'warn');
    } else if (invalidDates > 0 && invalidAmts === 0 && invalidTypes === 0 && malformedRows === 0) {
      showToast('Invalid transaction date in CSV (expected YYYY-MM-DD).', 'error');
    } else if (invalidAmts > 0 && invalidDates === 0 && invalidTypes === 0 && malformedRows === 0) {
      showToast('Invalid transaction amount in CSV.', 'error');
    } else if (invalidTypes > 0 && invalidDates === 0 && invalidAmts === 0 && malformedRows === 0) {
      showToast('Invalid transaction type in CSV (expected income or expense).', 'error');
    } else if (malformedRows > 0 && invalidDates === 0 && invalidAmts === 0 && invalidTypes === 0) {
      showToast('Malformed CSV rows (expected 5 columns).', 'error');
    } else {
      showToast('No valid rows found in CSV.', 'error');
    }
    return;
  }

  saveTransactions([...existing, ...toAdd]);
  refreshAll();
  const dupNote = duplicates > 0 ? ` (${duplicates} duplicate${duplicates !== 1 ? 's' : ''} skipped)` : '';
  showToast(`Imported ${toAdd.length} transaction${toAdd.length !== 1 ? 's' : ''} from CSV!${dupNote}`, 'success');
}

function initExport() {
  document.getElementById('exportCsvBtn')?.addEventListener('click',  exportCSV);
  document.getElementById('exportJsonBtn')?.addEventListener('click', exportJSON);

  const fileInput = document.getElementById('importFileInput');
  document.getElementById('importBtn')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', (e) => {
    handleImportFile(e.target.files?.[0]);
    e.target.value = '';
  });
}

/* ── Greeting & Date ── */

function initGreeting(name) {
  const hour = new Date().getHours();
  let greeting = 'morning';
  if (hour >= 12 && hour < 17)      greeting = 'afternoon';
  else if (hour >= 17 || hour < 5)  greeting = 'evening';

  setText('timeGreeting', greeting);
  setText('greetName', name?.split(' ')[0] || 'there');
  setText('todayDate', new Date().toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  }));
}

/* ── Profile Setup ── */

function initProfile(session) {
  document.getElementById('saveProfileBtn')?.addEventListener('click', async () => {
    const newName = document.getElementById('profileNameInput')?.value.trim();
    if (!newName) { showToast('Name cannot be empty.', 'error'); return; }

    // Update Firebase profile
    try {
      await window.SpendWiseAuth.changeDisplayName(newName);
    } catch {
      showToast('Could not update profile. Please sign in again.', 'error');
      return;
    }

    setText('userName', newName.split(' ')[0]);
    const avatar = document.getElementById('userAvatar');
    if (avatar) avatar.textContent = newName.charAt(0).toUpperCase();

    renderProfile({ ...session, name: newName });
    setText('greetName', newName.split(' ')[0]);
    showToast(`Name updated to "${newName}"!`, 'success');
  });

  // profile tab data buttons wire up to same functions
  document.getElementById('profileExportCsv')?.addEventListener('click',  exportCSV);
  document.getElementById('profileExportJson')?.addEventListener('click', exportJSON);
  document.getElementById('profileImportBtn')?.addEventListener('click', () => {
    document.getElementById('importFileInput')?.click();
  });
}

/* ── Keyboard Shortcuts ── */

function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.querySelector('.modal-backdrop.open')) return;

    switch (e.key) {
      case 'n': case 'N':
        e.preventDefault();
        document.getElementById('txAmount')?.focus();
        break;
      case '/':
        e.preventDefault();
        document.getElementById('searchInput')?.focus();
        break;
      case 'd': case 'D': {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
        break;
      }
    }
  });
}

/* ── Main Init ── */

function initDashboard() {
  /* Dashboard initialization is now handled by firebase-auth.js onAuthStateChanged
     observer.  This function is kept for backward compatibility but will not
     run the main initialization flow — that is deferred to the Firebase observer.
   */
  /* Intentionally left minimal — Firebase observer manages auth-gated init. */
}

/* ── Entry Point ── */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
});

/* ── Exports for index.html module script ── */
export {
  initGreeting,
  initTabs,
  initForm,
  initBudget,
  initFilters,
  initModals,
  initExport,
  initProfile,
  initKeyboardShortcuts,
  refreshAll,
  applyTheme,
  logout,
  getTransactions,
  getBudget,
  calcSummary,
  addTransaction,
  deleteTransaction,
  updateTransaction,
  saveBudget,
  renderSummary,
  renderTransactions,
  renderBudget,
  renderInsights,
  renderRecent,
  renderProfile,
  populateCategoryFilter,
  showToast,
  fmt,
  fmtDate,
  todayStr,
  getMonthStr,
  uid,
  escHtml,
  catIcon,
  CATEGORY_ICON_MAP,
  ICON_PATHS,
  svgIcon,
  setType,
  setEditType,
  handleEdit,
  handleDelete,
  exportCSV,
  exportJSON,
  triggerDownload,
  handleImportFile,
  importJSON,
  importCSV,
  initTheme,
  requireAuth,
  getCurrentUser,
  getCurrentUid,
  authReady,
  KEYS,
};
