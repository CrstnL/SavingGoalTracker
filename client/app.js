/* ═══════════════════════════════════════════════════════════════
   Goal Tracker | app.js
   Connected to Express backend API at localhost:3000
═══════════════════════════════════════════════════════════════ */

const API = 'http://localhost:3000/api';

// ── State ────────────────────────────────────────────────────────
let currentUser     = null;   // { id, name, email }
let authToken       = null;   // JWT
let depositTargetId = null;
let goalsFilter     = 'all';
let cachedGoals     = [];
let cachedActivity  = [];

// ── API Helper ───────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

  const res  = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

// ── Token persistence ────────────────────────────────────────────
function saveSession(token) {
  authToken = token;
  localStorage.setItem('gt_token', token);
}
function loadSession() {
  return localStorage.getItem('gt_token');
}
function clearSession() {
  authToken = null;
  localStorage.removeItem('gt_token');
}

// ── Init ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  bindAuthEvents();
  bindNavEvents();
  bindGoalFormEvents();
  bindModalEvents();
  bindFilterEvents();
  bindMobileMenu();

  // Min date for deadline
  const today = new Date().toISOString().split('T')[0];
  const deadlineInput = document.getElementById('goal-deadline');
  if (deadlineInput) deadlineInput.min = today;

  updateHeaderDate();

  // Auto-login from saved token
  const savedToken = loadSession();
  if (savedToken) {
    authToken = savedToken;
    try {
      const data = await apiFetch('/auth/me');
      loginUser(data.user);
    } catch {
      clearSession();
    }
  }
});

// ── Auth Events ──────────────────────────────────────────────────
function bindAuthEvents() {
  // Tab switcher
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      document.getElementById(`tab-${tab}`).classList.add('active');
      clearErrors();
    });
  });

  // Switch links
  document.querySelectorAll('[data-switch]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = link.dataset.switch;
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tab);
      });
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      document.getElementById(`tab-${tab}`).classList.add('active');
      clearErrors();
    });
  });

  document.getElementById('signin-btn').addEventListener('click', handleSignIn);
  document.getElementById('signin-password').addEventListener('keydown', e => { if (e.key === 'Enter') handleSignIn(); });

  document.getElementById('register-btn').addEventListener('click', handleRegister);
  document.getElementById('reg-confirm').addEventListener('keydown', e => { if (e.key === 'Enter') handleRegister(); });

  document.getElementById('logout-btn').addEventListener('click', handleLogout);
}

// ── Sign In ──────────────────────────────────────────────────────
async function handleSignIn() {
  const email    = document.getElementById('signin-username').value.trim();
  const password = document.getElementById('signin-password').value;
  const errEl    = document.getElementById('signin-error');
  errEl.textContent = '';

  if (!email || !password) { errEl.textContent = '⚠ Please fill in all fields.'; return; }

  const btn = document.getElementById('signin-btn');
  btn.textContent = 'Signing in…';
  btn.disabled = true;

  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    saveSession(data.token);
    loginUser(data.user);
  } catch (err) {
    errEl.textContent = '⚠ ' + err.message;
  } finally {
    btn.textContent = 'Sign In →';
    btn.disabled = false;
  }
}

// ── Register ─────────────────────────────────────────────────────
async function handleRegister() {
  const name            = document.getElementById('reg-name').value.trim();
  const email           = document.getElementById('reg-username').value.trim();
  const password        = document.getElementById('reg-password').value;
  const confirmPassword = document.getElementById('reg-confirm').value;
  const errEl           = document.getElementById('reg-error');
  errEl.textContent = '';

  if (!name || !email || !password || !confirmPassword) {
    errEl.textContent = '⚠ Please fill in all fields.'; return;
  }
  if (password.length < 6) {
    errEl.textContent = '⚠ Password must be at least 6 characters.'; return;
  }
  if (password !== confirmPassword) {
    errEl.textContent = '⚠ Passwords do not match.'; return;
  }

  const btn = document.getElementById('register-btn');
  btn.textContent = 'Creating account…';
  btn.disabled = true;

  try {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, confirmPassword }),
    });
    saveSession(data.token);
    loginUser(data.user);
    showToast('Account created! Welcome to Goal Tracker. ✦');
  } catch (err) {
    errEl.textContent = '⚠ ' + err.message;
  } finally {
    btn.textContent = 'Create Account →';
    btn.disabled = false;
  }
}

// ── Login User (after successful auth) ──────────────────────────
function loginUser(user) {
  currentUser = user;

  const name = user.name || user.email;
  document.getElementById('user-display-name').textContent = name;
  document.getElementById('user-avatar').textContent = name.charAt(0).toUpperCase();
  document.getElementById('dashboard-greeting').textContent =
    `Good ${getTimeOfDay()}, ${name.split(' ')[0]}.`;

  document.getElementById('auth-screen').classList.remove('active');
  document.getElementById('app-screen').classList.add('active');

  navigateTo('dashboard');
}

// ── Logout ───────────────────────────────────────────────────────
function handleLogout() {
  if (!confirm('Are you sure you want to sign out?')) return;
  currentUser    = null;
  cachedGoals    = [];
  cachedActivity = [];
  clearSession();

  document.getElementById('app-screen').classList.remove('active');
  document.getElementById('auth-screen').classList.add('active');

  ['signin-username','signin-password','reg-name','reg-username','reg-password','reg-confirm']
    .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  clearErrors();
}

// ── Nav ──────────────────────────────────────────────────────────
function bindNavEvents() {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(el.dataset.page);
      closeMobileMenu();
    });
  });
}

function navigateTo(page) {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add('active');

  if (page === 'dashboard') refreshDashboard();
  if (page === 'goals')     refreshGoals();
  if (page === 'activity')  refreshActivity();
  if (page === 'add-goal')  clearGoalForm();
}

// ── Add Goal ─────────────────────────────────────────────────────
function bindGoalFormEvents() {
  document.getElementById('add-goal-btn').addEventListener('click', handleAddGoal);
}

async function handleAddGoal() {
  const title    = document.getElementById('goal-title').value.trim();
  const desc     = document.getElementById('goal-desc').value.trim();
  const amount   = document.getElementById('goal-amount').value;
  const deadline = document.getElementById('goal-deadline').value;
  const errEl    = document.getElementById('goal-error');
  errEl.textContent = '';

  if (!title)   { errEl.textContent = '⚠ Goal title is required.'; return; }
  if (!amount || parseFloat(amount) <= 0) { errEl.textContent = '⚠ Enter a valid target amount.'; return; }
  if (!deadline){ errEl.textContent = '⚠ Please pick a deadline.'; return; }

  const btn = document.getElementById('add-goal-btn');
  btn.textContent = 'Creating…';
  btn.disabled = true;

  try {
    await apiFetch('/goals', {
      method: 'POST',
      body: JSON.stringify({ title, desc, targetAmount: parseFloat(amount), deadline }),
    });
    showToast('Goal created! ✦');
    clearGoalForm();
    navigateTo('goals');
  } catch (err) {
    errEl.textContent = '⚠ ' + err.message;
  } finally {
    btn.textContent = 'Create Goal ✦';
    btn.disabled = false;
  }
}

function clearGoalForm() {
  ['goal-title','goal-desc','goal-amount','goal-deadline'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const errEl = document.getElementById('goal-error');
  if (errEl) errEl.textContent = '';
}

// ── Deposit Modal ────────────────────────────────────────────────
function bindModalEvents() {
  document.getElementById('modal-close').addEventListener('click', closeDepositModal);
  document.getElementById('deposit-modal').addEventListener('click', e => {
    if (e.target === document.getElementById('deposit-modal')) closeDepositModal();
  });
  document.getElementById('confirm-deposit-btn').addEventListener('click', handleDeposit);
}

function openDepositModal(goalId) {
  const goal = cachedGoals.find(g => g.id === goalId);
  if (!goal) return;

  depositTargetId = goalId;
  const pct = Math.min(Math.round((goal.savedAmount / goal.targetAmount) * 100), 100);

  document.getElementById('modal-goal-name').textContent = goal.title;
  document.getElementById('modal-current').textContent   = formatCurrency(goal.savedAmount);
  document.getElementById('modal-target').textContent    = '/ ' + formatCurrency(goal.targetAmount);
  document.getElementById('modal-progress-fill').style.width = pct + '%';
  document.getElementById('deposit-amount').value = '';
  document.getElementById('deposit-note').value   = '';
  document.getElementById('deposit-error').textContent = '';

  document.getElementById('deposit-modal').classList.remove('hidden');
}

function closeDepositModal() {
  document.getElementById('deposit-modal').classList.add('hidden');
  depositTargetId = null;
}

async function handleDeposit() {
  const amount = document.getElementById('deposit-amount').value;
  const note   = document.getElementById('deposit-note').value.trim();
  const errEl  = document.getElementById('deposit-error');
  errEl.textContent = '';

  if (!amount || parseFloat(amount) <= 0) {
    errEl.textContent = '⚠ Enter a valid deposit amount.'; return;
  }

  const btn = document.getElementById('confirm-deposit-btn');
  btn.textContent = 'Saving…';
  btn.disabled = true;

  try {
    const data = await apiFetch(`/goals/${depositTargetId}/deposit`, {
      method: 'POST',
      body: JSON.stringify({ amount: parseFloat(amount), note }),
    });
    closeDepositModal();
    showToast(data.message);
    await refreshDashboard();
    await refreshGoals();
  } catch (err) {
    errEl.textContent = '⚠ ' + err.message;
  } finally {
    btn.textContent = 'Confirm Deposit →';
    btn.disabled = false;
  }
}

// ── Filter ───────────────────────────────────────────────────────
function bindFilterEvents() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      goalsFilter = btn.dataset.filter;
      renderGoals();
    });
  });
}

// ── Refresh Functions ────────────────────────────────────────────
async function refreshDashboard() {
  try {
    const [goalsData, activityData] = await Promise.all([
      apiFetch('/goals'),
      apiFetch('/activity'),
    ]);

    cachedGoals    = goalsData.goals       || [];
    cachedActivity = activityData.activity || [];

    const goals    = cachedGoals;
    const activity = cachedActivity;

    const totalSaved     = goals.reduce((sum, g) => sum + g.savedAmount, 0);
    const activeGoals    = goals.filter(g => !g.completed).length;
    const completedGoals = goals.filter(g => g.completed).length;
    const avgCompletion  = goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + (g.savedAmount / g.targetAmount) * 100, 0) / goals.length)
      : 0;

    document.getElementById('stat-total-saved').textContent    = formatCurrency(totalSaved);
    document.getElementById('stat-active-goals').textContent   = activeGoals;
    document.getElementById('stat-avg-completion').textContent = avgCompletion + '%';
    document.getElementById('stat-completed').textContent      = completedGoals;

    // Goals mini list (top 4)
    const miniList = document.getElementById('dashboard-goals-list');
    const topGoals = goals.slice(0, 4);
    if (topGoals.length === 0) {
      miniList.innerHTML = `<div class="empty-state"><p class="empty-icon">◈</p><p>No goals yet. <a href="#" data-page="add-goal">Add your first goal →</a></p></div>`;
      miniList.querySelectorAll('[data-page]').forEach(el =>
        el.addEventListener('click', e => { e.preventDefault(); navigateTo(el.dataset.page); })
      );
    } else {
      miniList.innerHTML = topGoals.map(g => {
        const pct = Math.min(Math.round((g.savedAmount / g.targetAmount) * 100), 100);
        return `
          <div class="goal-mini-card">
            <div>
              <div class="goal-mini-title">${escHtml(g.title)}</div>
              <div class="goal-mini-bar-wrap"><div class="goal-mini-bar-fill" style="width:${pct}%"></div></div>
            </div>
            <div class="goal-mini-pct">${pct}%</div>
          </div>`;
      }).join('');
    }

    // Activity (top 5)
    const actList = document.getElementById('dashboard-activity-list');
    renderActivityList(actList, activity.slice(0, 5));

  } catch (err) {
    console.error('Dashboard refresh error:', err.message);
  }
}

async function refreshGoals() {
  try {
    const data  = await apiFetch('/goals');
    cachedGoals = data.goals || [];
    renderGoals();
  } catch (err) {
    console.error('Goals refresh error:', err.message);
  }
}

function renderGoals() {
  let goals = [...cachedGoals];
  if (goalsFilter === 'active')    goals = goals.filter(g => !g.completed);
  if (goalsFilter === 'completed') goals = goals.filter(g => g.completed);

  const grid = document.getElementById('goals-grid');
  if (goals.length === 0) {
    grid.innerHTML = `<div class="empty-state full-width"><p class="empty-icon">◎</p><p>No goals found. <a href="#" data-page="add-goal">Create one →</a></p></div>`;
    grid.querySelectorAll('[data-page]').forEach(el =>
      el.addEventListener('click', e => { e.preventDefault(); navigateTo(el.dataset.page); })
    );
    return;
  }

  grid.innerHTML = goals.map(g => {
    const pct         = Math.min(Math.round((g.savedAmount / g.targetAmount) * 100), 100);
    const deadlineStr = formatDate(g.deadline);
    const isCompleted = g.completed;
    return `
      <div class="goal-card ${isCompleted ? 'completed' : ''}">
        <div class="goal-card-header">
          <div>
            <div class="goal-card-title">${escHtml(g.title)}</div>
            ${g.desc ? `<div class="goal-card-desc">${escHtml(g.desc)}</div>` : ''}
          </div>
          <span class="goal-badge ${isCompleted ? 'badge-completed' : 'badge-active'}">
            ${isCompleted ? '✓ Done' : 'Active'}
          </span>
        </div>
        <div class="goal-amounts">
          <span class="goal-saved">${formatCurrency(g.savedAmount)}</span>
          <span class="goal-target">of ${formatCurrency(g.targetAmount)}</span>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
        <div class="goal-meta">
          <span>${pct}% complete</span>
          <span class="goal-pct">${formatCurrency(g.targetAmount - g.savedAmount)} left</span>
        </div>
        <div class="goal-card-footer">
          <div class="goal-deadline"><span class="deadline-label">Due: </span>${deadlineStr}</div>
          <button class="btn-deposit" data-id="${g.id}" ${isCompleted ? 'disabled' : ''}>
            ${isCompleted ? '✓ Complete' : '+ Deposit'}
          </button>
        </div>
      </div>`;
  }).join('');

  grid.querySelectorAll('.btn-deposit:not(:disabled)').forEach(btn => {
    btn.addEventListener('click', () => openDepositModal(btn.dataset.id));
  });
}

async function refreshActivity() {
  try {
    const data     = await apiFetch('/activity');
    cachedActivity = data.activity || [];
    const list     = document.getElementById('activity-full-list');
    renderActivityList(list, cachedActivity);
  } catch (err) {
    console.error('Activity refresh error:', err.message);
  }
}

function renderActivityList(container, activity) {
  if (!activity || activity.length === 0) {
    container.innerHTML = `<div class="empty-state"><p class="empty-icon">≋</p><p>No deposits yet.</p></div>`;
    return;
  }
  container.innerHTML = activity.map(a => `
    <div class="activity-item">
      <div class="activity-dot"></div>
      <div class="activity-body">
        <div class="activity-title">${escHtml(a.goalTitle)}${a.note
          ? ` — <span style="font-weight:400;color:var(--text-muted)">${escHtml(a.note)}</span>`
          : ''}</div>
        <div class="activity-meta">${formatDateTime(a.timestamp)}</div>
      </div>
      <div class="activity-amount">+${formatCurrency(a.amount)}</div>
    </div>
  `).join('');
}

// ── Mobile Menu ──────────────────────────────────────────────────
function bindMobileMenu() {
  let overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }
  document.getElementById('hamburger').addEventListener('click', () => {
    document.querySelector('.sidebar').classList.add('open');
    overlay.classList.add('active');
  });
  overlay.addEventListener('click', closeMobileMenu);
}

function closeMobileMenu() {
  document.querySelector('.sidebar').classList.remove('open');
  const overlay = document.querySelector('.sidebar-overlay');
  if (overlay) overlay.classList.remove('active');
}

// ── Utilities ────────────────────────────────────────────────────
function formatCurrency(amount) {
  return '₱' + Number(amount).toLocaleString('en-PH', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
    + ' · ' + d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function updateHeaderDate() {
  const el = document.getElementById('header-date');
  if (!el) return;
  el.innerHTML = new Date().toLocaleDateString('en-PH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function clearErrors() {
  document.querySelectorAll('.auth-error, .form-error').forEach(el => el.textContent = '');
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
}