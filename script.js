/**
 * SpendWise — Expense Tracker
 * script.js | Vanilla JS + LocalStorage
 */

'use strict';

/* ── State / Constants ── */

const KEYS = {
  USERS:   'sw_users',
  SESSION: 'sw_session',
  THEME:   'sw_theme',
};

const CATEGORY_ICONS = {
  'Salary':        '💼', 'Freelance':    '💻', 'Investment':  '📊',
  'Business':      '🏢', 'Gift':         '🎁', 'Other Income':'💵',
  'Food & Dining': '🍽️', 'Transport':   '🚗', 'Shopping':    '🛍️',
  'Utilities':     '💡', 'Housing':      '🏠', 'Healthcare':  '💊',
  'Entertainment': '🎬', 'Education':    '📚', 'Travel':      '✈️',
  'Subscriptions': '📱', 'Personal Care':'💅', 'Other Expense':'💸',
};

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
  return new Date().toISOString().split('T')[0];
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
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ── Theme ── */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(KEYS.THEME, theme);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function initTheme() {
  applyTheme(localStorage.getItem(KEYS.THEME) || 'light');
  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

/* ── Session / Auth ── */

function getSession() {
  try {
    const raw = localStorage.getItem(KEYS.SESSION) || sessionStorage.getItem(KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function requireAuth() {
  const session = getSession();
  if (!session) { window.location.href = 'login.html'; return null; }
  return session;
}

function logout() {
  localStorage.removeItem(KEYS.SESSION);
  sessionStorage.removeItem(KEYS.SESSION);
  window.location.href = 'login.html';
}

/* ── Per-User Storage ── */

function getCurrentUser() {
  return getSession()?.email || 'default';
}

const txKey     = () => `transactions_${getCurrentUser()}`;
const budgetKey = () => `sw_budget_${getCurrentUser()}`;

function getTransactions() {
  try { return JSON.parse(localStorage.getItem(txKey()) || '[]'); }
  catch { return []; }
}

function saveTransactions(txns) {
  localStorage.setItem(txKey(), JSON.stringify(txns));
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
  const raw = localStorage.getItem(budgetKey());
  return raw ? parseFloat(raw) : null;
}

function saveBudget(val) {
  localStorage.setItem(budgetKey(), String(val));
}

/* ── Toast ── */

function showToast(msg, type = 'success') {
  const toast     = document.getElementById('toast');
  const toastMsg  = document.getElementById('toastMsg');
  const toastIcon = document.getElementById('toastIcon');
  if (!toast) return;
  const icons = { success: '✅', error: '❌', warn: '⚠️' };
  toastIcon.textContent = icons[type] || '💬';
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
  el.textContent = `${isUp ? '▲' : '▼'} ${Math.abs(pctChange).toFixed(0)}%`;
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
  const weekStartStr = weekStart.toISOString().split('T')[0];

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
        <div class="empty-icon">💸</div>
        <p>${txns.length === 0 ? 'No transactions yet.' : 'No results match your filters.'}</p>
        <small>${txns.length === 0 ? 'Add your first transaction from the Dashboard!' : 'Try adjusting your search or filters.'}</small>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map((t, i) => {
    const icon = CATEGORY_ICONS[t.category] || (t.type === 'income' ? '💵' : '💸');
    const sign = t.type === 'income' ? '+' : '-';
    return `
      <div class="transaction-item" style="animation-delay:${i * 0.04}s" data-id="${t.id}">
        <div class="t-icon ${t.type}">${icon}</div>
        <div class="t-info">
          <div class="t-desc">${escHtml(t.description || t.category)}</div>
          <div class="t-meta">
            <span class="t-category-badge">${escHtml(t.category)}</span>
            <span>📅 ${fmtDate(t.date)}</span>
            <span style="text-transform:capitalize; color:${t.type === 'income' ? 'var(--green)' : 'var(--red)'}; font-weight:600; font-size:11px;">${t.type}</span>
          </div>
        </div>
        <span class="t-amount ${t.type}">${sign}${fmt(t.amount)}</span>
        <div class="t-actions">
          <button class="t-edit"   onclick="handleEdit('${t.id}')"   title="Edit">✏️</button>
          <button class="t-delete" onclick="handleDelete('${t.id}')" title="Delete">🗑️</button>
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
    status.innerHTML = `🚨 Budget exceeded by ${fmt(monthExp - budget)}! Consider reviewing expenses.`;
  } else if (pct >= 80) {
    status.className = 'budget-status show warn';
    status.innerHTML = `⚠️ ${Math.round(pct)}% used. Only ${fmt(remaining)} remaining this month.`;
  } else {
    status.className = 'budget-status show safe';
    status.innerHTML = `✅ On track! ${fmt(remaining)} remaining (${Math.round(100 - pct)}% left).`;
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
        <div class="empty-icon" style="font-size:32px;">📊</div>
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
      <span>${CATEGORY_ICONS[top[0]] || '💸'}</span>
      <span>Highest spend: <strong>${escHtml(top[0])}</strong> at ${fmt(top[1])} (${Math.round((top[1] / total) * 100)}%)</span>
    </div>` : '';

  const barsHTML = sorted.slice(0, 6).map(([cat, amt]) => {
    const pct = Math.round((amt / total) * 100);
    return `
      <div class="insight-item">
        <span class="insight-cat">${CATEGORY_ICONS[cat] || '💸'} ${escHtml(cat)}</span>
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
        <div class="empty-icon" style="font-size:28px;">📝</div>
        <p style="font-size:13px;">No recent transactions.</p>
      </div>`;
    return;
  }

  container.innerHTML = recent.map(t => {
    const icon = CATEGORY_ICONS[t.category] || (t.type === 'income' ? '💵' : '💸');
    const sign = t.type === 'income' ? '+' : '-';
    return `
      <div class="recent-item">
        <div class="recent-left">
          <div class="recent-icon ${t.type}">${icon}</div>
          <div>
            <div class="recent-name">${escHtml(t.description || t.category)}</div>
            <div class="recent-date">${fmtDate(t.date)}</div>
          </div>
        </div>
        <span class="recent-amount ${t.type}">${sign}${fmt(t.amount)}</span>
      </div>`;
  }).join('');
}

/* ── Profile ── */

function renderProfile(session) {
  const name  = session.name || session.email || 'User';
  const first = name.split(' ')[0];

  setText('profileGreeting',    `Welcome, ${first} 👋`);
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

  const session = getSession();
  if (session) renderProfile(session);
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

// exposed globally for onclick handlers in HTML
window.setType     = (type) => setTypeToggle(type, 'txType',     'btnIncome',     'btnExpense');
window.setEditType = (type) => setTypeToggle(type, 'editTxType', 'editBtnIncome', 'editBtnExpense');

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

    if (!amount || amount <= 0) { showToast('Please enter a valid amount.', 'error'); return; }
    if (!category)              { showToast('Please select a category.',    'error'); return; }
    if (!date)                  { showToast('Please select a date.',        'error'); return; }

    addTransaction({ id: uid(), amount, type, category, date, description: desc, createdAt: new Date().toISOString() });

    e.target.reset();
    document.getElementById('txDate').value = todayStr();
    setType('income');
    refreshAll();
    showToast(`${type === 'income' ? '📈 Income' : '📉 Expense'} of ${fmt(amount)} added!`, 'success');

    // budget warning after adding expense
    const budget = getBudget();
    if (budget && type === 'expense') {
      const { monthExp } = calcSummary(getTransactions());
      const pct = (monthExp / budget) * 100;
      if (pct >= 100)     setTimeout(() => showToast('🚨 Monthly budget exceeded!', 'error'), 3200);
      else if (pct >= 80) setTimeout(() => showToast(`⚠️ Budget ${Math.round(pct)}% used — be careful!`, 'warn'), 3200);
    }
  });
}

/* ── Budget Setup ── */

function initBudget() {
  document.getElementById('setBudgetBtn')?.addEventListener('click', () => {
    const val = parseFloat(document.getElementById('budgetInput').value);
    if (!val || val <= 0) { showToast('Please enter a valid budget amount.', 'error'); return; }
    saveBudget(val);
    renderBudget();
    renderSummary(getTransactions());
    showToast(`Budget set to ${fmt(val)} 🎯`, 'success');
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

window.handleDelete = function(id) {
  const tx = getTransactions().find(t => t.id === id);
  if (!tx) return;
  const icon = CATEGORY_ICONS[tx.category] || (tx.type === 'income' ? '💵' : '💸');
  const sign = tx.type === 'income' ? '+' : '-';

  const preview = document.getElementById('deletePreview');
  if (preview) {
    preview.innerHTML = `
      <div class="delete-tx-preview">
        <span class="delete-tx-icon ${tx.type}">${icon}</span>
        <div>
          <div style="font-weight:600; font-size:14px;">${escHtml(tx.description || tx.category)}</div>
          <div style="font-size:12px; color:var(--text-muted);">${escHtml(tx.category)} · ${fmtDate(tx.date)}</div>
        </div>
        <span style="font-weight:700; color:${tx.type === 'income' ? 'var(--green)' : 'var(--red)'}; margin-left:auto;">
          ${sign}${fmt(tx.amount)}
        </span>
      </div>`;
  }

  const confirmBtn = document.getElementById('deleteModalConfirm');
  if (confirmBtn) confirmBtn.dataset.pendingId = id;
  openModal('deleteModalBackdrop');
};

window.handleEdit = function(id) {
  const tx = getTransactions().find(t => t.id === id);
  if (!tx) return;
  document.getElementById('editTxId').value     = tx.id;
  document.getElementById('editAmount').value   = tx.amount;
  document.getElementById('editCategory').value = tx.category;
  document.getElementById('editDate').value     = tx.date;
  document.getElementById('editDesc').value     = tx.description || '';
  setEditType(tx.type);
  openModal('editModalBackdrop');
};

function initModals() {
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

    if (!amount || amount <= 0) { showToast('Enter a valid amount.', 'error'); return; }
    if (!category)              { showToast('Select a category.', 'error');    return; }
    if (!date)                  { showToast('Select a date.', 'error');        return; }

    updateTransaction(id, { amount, type, category, date, description: desc });
    closeModal('editModalBackdrop');
    refreshAll();
    showToast('✏️ Transaction updated!', 'success');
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

function exportCSV() {
  const txns = getTransactions();
  if (txns.length === 0) { showToast('No transactions to export.', 'warn'); return; }

  const header = ['Date', 'Type', 'Category', 'Description', 'Amount'];
  const rows   = txns.map(t => [
    t.date, t.type, t.category,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    t.amount.toFixed(2)
  ]);

  const csv  = [header, ...rows].map(r => r.join(',')).join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv' }), 'SpendWise_Data.csv');
  showToast(`📊 Exported ${txns.length} transactions as CSV!`, 'success');
}

function exportJSON() {
  const txns = getTransactions();
  if (txns.length === 0) { showToast('No transactions to export.', 'warn'); return; }

  const data = { version: 1, exportedAt: new Date().toISOString(), user: getCurrentUser(), transactions: txns };
  triggerDownload(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'SpendWise_Backup.json');
  showToast(`💾 Backup saved — ${txns.length} transactions!`, 'success');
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

function importJSON(raw) {
  const parsed   = JSON.parse(raw);
  const incoming = Array.isArray(parsed) ? parsed
    : Array.isArray(parsed.transactions) ? parsed.transactions : null;

  if (!incoming) { showToast('Invalid JSON — expected transactions array.', 'error'); return; }
  if (!incoming.length) { showToast('File is empty, nothing imported.', 'warn'); return; }

  const sample = incoming[0];
  if (!sample.id || !sample.amount || !sample.type || !sample.date) {
    showToast('File structure looks invalid.', 'error'); return;
  }

  const existing    = getTransactions();
  const existingIds = new Set(existing.map(t => t.id));
  saveTransactions([...existing, ...incoming.filter(t => !existingIds.has(t.id))]);
  refreshAll();
  showToast(`✅ Imported ${incoming.length} transactions!`, 'success');
}

function importCSV(raw) {
  const lines = raw.trim().split('\n');
  if (lines.length < 2) { showToast('CSV file appears empty.', 'warn'); return; }

  const incoming = lines.slice(1)
    .map(line => {
      const parts = line.match(/(".*?"|[^,]+)(?=,|$)/g) || line.split(',');
      return parts.map(p => p.replace(/^"|"$/g, '').trim());
    })
    .filter(r => r.length >= 5 && r[3] && r[0])
    .map(r => ({
      id:          uid(),
      date:        r[0],
      type:        r[1] === 'income' ? 'income' : 'expense',
      category:    r[2] || 'Other Expense',
      description: r[3],
      amount:      parseFloat(r[4]) || 0,
      createdAt:   new Date().toISOString()
    }))
    .filter(t => t.amount > 0);

  if (!incoming.length) { showToast('No valid rows found in CSV.', 'error'); return; }
  saveTransactions([...getTransactions(), ...incoming]);
  refreshAll();
  showToast(`✅ Imported ${incoming.length} transactions from CSV!`, 'success');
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
  document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
    const newName = document.getElementById('profileNameInput')?.value.trim();
    if (!newName) { showToast('Name cannot be empty.', 'error'); return; }

    const updatedSession = { ...session, name: newName };
    const storage = localStorage.getItem(KEYS.SESSION) ? localStorage : sessionStorage;
    storage.setItem(KEYS.SESSION, JSON.stringify(updatedSession));

    setText('userName', newName.split(' ')[0]);
    const avatar = document.getElementById('userAvatar');
    if (avatar) avatar.textContent = newName.charAt(0).toUpperCase();

    renderProfile(updatedSession);
    setText('greetName', newName.split(' ')[0]);
    showToast(`✅ Name updated to "${newName}"!`, 'success');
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
  const session = requireAuth();
  if (!session) return;

  const name = session.name || session.email || 'User';

  // update nav user info
  const avatar = document.getElementById('userAvatar');
  if (avatar) avatar.textContent = name.charAt(0).toUpperCase();
  setText('userName', name.split(' ')[0]);

  initTheme();
  initGreeting(name);
  initTabs();
  initForm();
  initBudget();
  initFilters();
  initModals();
  initExport();
  initProfile(session);
  initKeyboardShortcuts();

  document.getElementById('logoutBtn')?.addEventListener('click', logout);
  refreshAll();
}

/* ── Entry Point ── */

document.addEventListener('DOMContentLoaded', () => {
  // apply theme immediately to avoid flash
  const savedTheme = localStorage.getItem(KEYS.THEME) || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  const page = window.location.pathname.split('/').pop() || 'index.html';
  if (page === 'index.html' || page === '' || page === '/') {
    initDashboard();
  }
});
