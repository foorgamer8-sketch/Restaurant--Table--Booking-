import { OWNER_PIN } from '../data/restaurant.js';
import { getAllReservations, getStats, updateReservationStatus, deleteReservation } from '../services/bookingService.js';
import { showToast } from '../main.js';

let isAuthenticated = false;
let filterDate = '';
let filterStatus = '';

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

function renderPinGate() {
  return `
    <div class="pin-gate page-enter">
      <div class="pin-card">
        <div class="pin-icon">🔐</div>
        <h2 class="pin-title">Owner Dashboard</h2>
        <p class="pin-subtitle">Enter your 4-digit PIN to access the dashboard</p>

        <div class="pin-input-group" id="pin-group">
          <input type="number" class="pin-digit" id="pin-1" maxlength="1" min="0" max="9" autocomplete="off" />
          <input type="number" class="pin-digit" id="pin-2" maxlength="1" min="0" max="9" autocomplete="off" />
          <input type="number" class="pin-digit" id="pin-3" maxlength="1" min="0" max="9" autocomplete="off" />
          <input type="number" class="pin-digit" id="pin-4" maxlength="1" min="0" max="9" autocomplete="off" />
        </div>

        <div class="pin-error" id="pin-error"></div>

        <button class="btn btn-primary btn-lg" id="pin-submit" style="width:100%">
          Unlock Dashboard
        </button>

        <p class="pin-hint">Default PIN: 1234</p>
      </div>
    </div>
  `;
}

function renderDashboardContent() {
  const today = getTodayStr();
  const stats = getStats(filterDate || today);
  let reservations = getAllReservations();

  // Sort by date descending, then by time
  reservations.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.time.localeCompare(b.time);
  });

  // Apply filters
  if (filterDate) {
    reservations = reservations.filter(r => r.date === filterDate);
  }
  if (filterStatus) {
    reservations = reservations.filter(r => r.status === filterStatus);
  }

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return `
    <div class="dashboard-page page-enter">
      <div class="dash-header">
        <div>
          <h1 class="dash-title">Owner <span class="text-accent">Dashboard</span></h1>
          <p class="dash-date">${todayFormatted}</p>
        </div>
        <button class="btn btn-secondary" id="dash-logout">🔒 Lock</button>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon amber">📋</div>
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">Total Reservations</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">✓</div>
          <div class="stat-value">${stats.confirmed}</div>
          <div class="stat-label">Confirmed</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue">👤</div>
          <div class="stat-value">${stats.totalGuests}</div>
          <div class="stat-label">Expected Guests</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">✗</div>
          <div class="stat-value">${stats.cancelled}</div>
          <div class="stat-label">Cancelled</div>
        </div>
      </div>

      <div class="filter-bar">
        <div class="form-group">
          <input type="date" class="form-input" id="filter-date" value="${filterDate}" placeholder="Filter by date" />
        </div>
        <div class="form-group">
          <select class="form-select" id="filter-status">
            <option value="">All Statuses</option>
            <option value="confirmed" ${filterStatus === 'confirmed' ? 'selected' : ''}>Confirmed</option>
            <option value="completed" ${filterStatus === 'completed' ? 'selected' : ''}>Completed</option>
            <option value="cancelled" ${filterStatus === 'cancelled' ? 'selected' : ''}>Cancelled</option>
          </select>
        </div>
        <button class="btn btn-secondary btn-sm" id="filter-clear">Clear Filters</button>
      </div>

      <div class="reservations-card">
        <div class="reservations-card-header">
          <span class="reservations-card-title">Reservations (${reservations.length})</span>
        </div>
        <div class="res-table-wrapper">
          ${reservations.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">📭</div>
                 <p>No reservations found</p>
               </div>`
            : `<table class="res-table" id="res-table">
                <thead>
                  <tr>
                    <th>Confirmation</th>
                    <th>Guest</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Party</th>
                    <th>Table</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${reservations.map(r => {
                    const dateF = new Date(r.date + 'T00:00:00').toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric',
                    });
                    const statusBadge = r.status === 'confirmed' ? 'badge-success'
                      : r.status === 'completed' ? 'badge-info'
                      : 'badge-danger';

                    return `
                      <tr>
                        <td><code style="color:var(--accent-primary);font-size:var(--text-xs)">${r.id}</code></td>
                        <td>
                          <div class="res-guest-name">${r.name}</div>
                          <div class="res-guest-email">${r.email}</div>
                        </td>
                        <td>${dateF}</td>
                        <td>${r.time}</td>
                        <td>${r.guests}</td>
                        <td>${r.tableLabel} · ${r.tableSection}</td>
                        <td><span class="badge ${statusBadge}">${r.status}</span></td>
                        <td>
                          <div class="res-actions">
                            ${r.status === 'confirmed' ? `
                              <button class="btn btn-success btn-sm" data-action="complete" data-id="${r.id}" title="Mark as Completed">✓</button>
                              <button class="btn btn-danger btn-sm" data-action="cancel" data-id="${r.id}" title="Cancel">✗</button>
                            ` : `
                              <button class="btn btn-danger btn-sm" data-action="delete" data-id="${r.id}" title="Delete">🗑</button>
                            `}
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>`
          }
        </div>
      </div>
    </div>
  `;
}

export function renderDashboard() {
  if (isAuthenticated) {
    return renderDashboardContent();
  }
  return renderPinGate();
}

export function initDashboardListeners() {
  // PIN input handling
  const pinGroup = document.getElementById('pin-group');
  if (pinGroup) {
    const digits = pinGroup.querySelectorAll('.pin-digit');
    digits.forEach((input, i) => {
      input.addEventListener('input', (e) => {
        const val = e.target.value;
        if (val.length > 1) e.target.value = val.slice(-1);
        if (val && i < digits.length - 1) {
          digits[i + 1].focus();
        }
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && i > 0) {
          digits[i - 1].focus();
        }
        if (e.key === 'Enter') {
          document.getElementById('pin-submit')?.click();
        }
      });
    });

    // Auto-focus first digit
    setTimeout(() => digits[0]?.focus(), 100);
  }

  // PIN submit
  const submitBtn = document.getElementById('pin-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const pin = [1,2,3,4].map(n => document.getElementById(`pin-${n}`)?.value || '').join('');
      if (pin === OWNER_PIN) {
        isAuthenticated = true;
        const content = document.getElementById('page-content');
        if (content) {
          content.innerHTML = renderDashboardContent();
          initDashboardListeners();
        }
        showToast('Welcome back, Owner!', 'success');
      } else {
        const err = document.getElementById('pin-error');
        if (err) err.textContent = 'Incorrect PIN. Please try again.';
        // Shake animation
        const card = document.querySelector('.pin-card');
        if (card) {
          card.style.animation = 'none';
          card.offsetHeight; // reflow
          card.style.animation = 'shake 0.4s ease';
        }
      }
    });
  }

  // Logout
  const logoutBtn = document.getElementById('dash-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      isAuthenticated = false;
      const content = document.getElementById('page-content');
      if (content) {
        content.innerHTML = renderPinGate();
        initDashboardListeners();
      }
    });
  }

  // Filters
  const filterDateEl = document.getElementById('filter-date');
  const filterStatusEl = document.getElementById('filter-status');
  const filterClearBtn = document.getElementById('filter-clear');

  if (filterDateEl) {
    filterDateEl.addEventListener('change', (e) => {
      filterDate = e.target.value;
      refreshDashboard();
    });
  }

  if (filterStatusEl) {
    filterStatusEl.addEventListener('change', (e) => {
      filterStatus = e.target.value;
      refreshDashboard();
    });
  }

  if (filterClearBtn) {
    filterClearBtn.addEventListener('click', () => {
      filterDate = '';
      filterStatus = '';
      refreshDashboard();
    });
  }

  // Table action buttons
  const table = document.getElementById('res-table');
  if (table) {
    table.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;

      const { action, id } = btn.dataset;

      if (action === 'complete') {
        updateReservationStatus(id, 'completed');
        showToast('Reservation marked as completed.', 'success');
        refreshDashboard();
      }

      if (action === 'cancel') {
        updateReservationStatus(id, 'cancelled');
        showToast('Reservation cancelled.', 'success');
        refreshDashboard();
      }

      if (action === 'delete') {
        deleteReservation(id);
        showToast('Reservation deleted.', 'success');
        refreshDashboard();
      }
    });
  }
}

function refreshDashboard() {
  const content = document.getElementById('page-content');
  if (content) {
    content.innerHTML = renderDashboardContent();
    initDashboardListeners();
  }
}

// Add shake keyframe
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-10px); }
    40% { transform: translateX(10px); }
    60% { transform: translateX(-6px); }
    80% { transform: translateX(6px); }
  }
`;
document.head.appendChild(style);
