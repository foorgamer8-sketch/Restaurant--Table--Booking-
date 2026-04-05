import { TIME_SLOTS, TABLES } from '../data/restaurant.js';
import { getAvailableTables, createReservation } from '../services/bookingService.js';
import { showToast, navigateTo } from '../main.js';

let currentStep = 1;
let bookingData = { date: '', time: '', guests: 1, tableId: null };
let selectedTableData = null;

function getMinDate() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

function renderProgress() {
  const steps = [
    { num: 1, label: 'Date & Time' },
    { num: 2, label: 'Select Table' },
    { num: 3, label: 'Your Details' },
  ];

  return steps.map((s, i) => {
    const isActive = s.num === currentStep;
    const isCompleted = s.num < currentStep;
    const circleClass = isCompleted ? 'completed' : isActive ? 'active' : '';
    const labelClass = isCompleted ? 'completed' : isActive ? 'active' : '';
    const connector = i < steps.length - 1
      ? `<div class="step-connector ${s.num < currentStep ? 'completed' : ''}"></div>` : '';

    return `
      <div class="wizard-step">
        <div class="step-circle ${circleClass}">${isCompleted ? '✓' : s.num}</div>
        <span class="step-label ${labelClass}">${s.label}</span>
      </div>
      ${connector}
    `;
  }).join('');
}

function renderStep1() {
  return `
    <div class="wizard-card">
      <h2 class="wizard-card-title">When would you like to <span class="text-accent">dine</span>?</h2>
      <p class="wizard-card-subtitle">Select your preferred date, time, and party size</p>

      <div class="booking-form-grid">
        <div class="form-group">
          <label class="form-label" for="booking-date">Date</label>
          <input type="date" id="booking-date" class="form-input"
                 min="${getMinDate()}" value="${bookingData.date}" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="booking-time">Time</label>
          <select id="booking-time" class="form-select" required>
            <option value="">Select a time</option>
            ${TIME_SLOTS.map(t => `<option value="${t}" ${bookingData.time === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="booking-guests">Guests</label>
          <select id="booking-guests" class="form-select" required>
            ${[1,2,3,4,5,6,7,8].map(n =>
              `<option value="${n}" ${bookingData.guests === n ? 'selected' : ''}>${n} ${n === 1 ? 'Guest' : 'Guests'}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <div class="wizard-nav">
        <div class="spacer"></div>
        <button class="btn btn-primary" id="step1-next">
          Find Tables →
        </button>
      </div>
    </div>
  `;
}

function renderStep2() {
  const tables = getAvailableTables(bookingData.date, bookingData.time, bookingData.guests);

  return `
    <div class="wizard-card">
      <h2 class="wizard-card-title">Choose your <span class="text-accent">table</span></h2>
      <p class="wizard-card-subtitle">
        Showing tables for <strong>${bookingData.guests} guests</strong> on
        <strong>${new Date(bookingData.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</strong>
        at <strong>${bookingData.time}</strong>
      </p>

      <div class="floor-plan-header">
        <div class="floor-plan-legend">
          <div class="legend-item"><div class="legend-dot available"></div> Available</div>
          <div class="legend-item"><div class="legend-dot occupied"></div> Occupied</div>
          <div class="legend-item"><div class="legend-dot selected"></div> Selected</div>
          <div class="legend-item"><div class="legend-dot too-small"></div> Too Small</div>
        </div>
      </div>

      <div class="floor-plan" id="floor-plan">
        ${tables.map(t => {
          let statusClass = '';
          let statusIcon = '';
          let clickable = false;

          if (t.reserved) {
            statusClass = 'occupied';
            statusIcon = '🔒';
          } else if (!t.available && !t.reserved) {
            statusClass = 'too-small';
            statusIcon = '';
          } else {
            statusClass = 'available';
            statusIcon = '';
            clickable = true;
          }

          if (bookingData.tableId === t.id && clickable) {
            statusClass = 'selected';
            statusIcon = '✦';
          }

          return `
            <div class="table-cell ${t.shape} ${statusClass}"
                 data-table-id="${t.id}"
                 ${clickable ? 'data-clickable="true"' : ''}
                 role="button"
                 aria-label="Table ${t.label}, seats ${t.capacity}, ${statusClass}">
              ${statusIcon ? `<span class="table-status-icon">${statusIcon}</span>` : ''}
              <span class="table-label">${t.label}</span>
              <span class="table-capacity">${t.capacity} seats</span>
              <span class="table-section-tag">${t.section}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div id="selected-table-display">
        ${bookingData.tableId ? renderSelectedInfo(tables.find(t => t.id === bookingData.tableId)) : ''}
      </div>

      <div class="wizard-nav">
        <button class="btn btn-secondary" id="step2-back">← Back</button>
        <button class="btn btn-primary" id="step2-next" ${!bookingData.tableId ? 'disabled style="opacity:0.5;pointer-events:none"' : ''}>
          Continue →
        </button>
      </div>
    </div>
  `;
}

function renderSelectedInfo(table) {
  if (!table) return '';
  return `
    <div class="selected-table-info">
      <span class="icon">✦</span>
      <span>
        Selected: <strong>${table.label}</strong> — ${table.section} section,
        seats up to ${table.capacity} guests
      </span>
    </div>
  `;
}

function renderStep3() {
  const table = TABLES.find(t => t.id === bookingData.tableId);

  return `
    <div class="wizard-card">
      <h2 class="wizard-card-title">Almost there! <span class="text-accent">Your details</span></h2>
      <p class="wizard-card-subtitle">Tell us who to expect — we'll confirm your reservation instantly</p>

      <div class="details-grid">
        <div class="form-group">
          <label class="form-label" for="guest-name">Full Name *</label>
          <input type="text" id="guest-name" class="form-input" placeholder="John Doe" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="guest-email">Email *</label>
          <input type="email" id="guest-email" class="form-input" placeholder="john@example.com" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="guest-phone">Phone *</label>
          <input type="tel" id="guest-phone" class="form-input" placeholder="+1 (555) 000-0000" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="guest-requests">Special Requests</label>
          <input type="text" id="guest-requests" class="form-input" placeholder="Allergies, celebrations, seating preference..." />
        </div>
      </div>

      <div style="margin-top:var(--space-6); padding:var(--space-4) var(--space-6); background:var(--bg-tertiary); border-radius:var(--radius-md); font-size:var(--text-sm); color:var(--text-secondary);">
        <strong style="color:var(--text-primary)">Reservation Summary:</strong><br/>
        📅 ${new Date(bookingData.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}<br/>
        🕐 ${bookingData.time} · 👤 ${bookingData.guests} guest${bookingData.guests > 1 ? 's' : ''}<br/>
        🪑 ${table.label} — ${table.section} (seats ${table.capacity})
      </div>

      <div class="wizard-nav">
        <button class="btn btn-secondary" id="step3-back">← Back</button>
        <button class="btn btn-primary btn-lg" id="step3-confirm">
          ✦ Confirm Reservation
        </button>
      </div>
    </div>
  `;
}

function renderCurrentStep() {
  if (currentStep === 1) return renderStep1();
  if (currentStep === 2) return renderStep2();
  if (currentStep === 3) return renderStep3();
}

export function renderBooking() {
  currentStep = 1;
  bookingData = { date: '', time: '', guests: 1, tableId: null };
  selectedTableData = null;

  return `
    <div class="booking-page page-enter">
      <div class="text-center mb-8">
        <h1 class="section-heading">Reserve Your <span class="accent">Table</span></h1>
        <p class="section-subtitle">Three simple steps to your perfect dining experience</p>
      </div>

      <div class="wizard-progress" id="wizard-progress">
        ${renderProgress()}
      </div>

      <div id="wizard-body">
        ${renderCurrentStep()}
      </div>
    </div>
  `;
}

export function initBookingListeners() {
  const body = document.getElementById('wizard-body');
  if (!body) return;

  body.addEventListener('click', handleClick);
  body.addEventListener('change', handleChange);
}

function handleChange(e) {
  if (e.target.id === 'booking-date') bookingData.date = e.target.value;
  if (e.target.id === 'booking-time') bookingData.time = e.target.value;
  if (e.target.id === 'booking-guests') bookingData.guests = parseInt(e.target.value);
}

function handleClick(e) {
  const btn = e.target.closest('button') || e.target.closest('[data-clickable]');
  if (!btn) return;

  if (btn.id === 'step1-next') {
    // read current form values
    const dateEl = document.getElementById('booking-date');
    const timeEl = document.getElementById('booking-time');
    const guestsEl = document.getElementById('booking-guests');
    if (dateEl) bookingData.date = dateEl.value;
    if (timeEl) bookingData.time = timeEl.value;
    if (guestsEl) bookingData.guests = parseInt(guestsEl.value);

    if (!bookingData.date || !bookingData.time) {
      showToast('Please select both date and time.', 'error');
      return;
    }
    goToStep(2);
  }

  if (btn.id === 'step2-back') goToStep(1);
  if (btn.id === 'step2-next') {
    if (!bookingData.tableId) {
      showToast('Please select a table.', 'error');
      return;
    }
    goToStep(3);
  }
  if (btn.id === 'step3-back') goToStep(2);

  if (btn.id === 'step3-confirm') {
    confirmBooking();
  }

  // Table selection
  if (btn.dataset.clickable && btn.dataset.tableId) {
    const id = parseInt(btn.dataset.tableId);
    bookingData.tableId = bookingData.tableId === id ? null : id;
    refreshStep();
  }
}

function goToStep(step) {
  currentStep = step;
  refreshStep();
}

function refreshStep() {
  const progress = document.getElementById('wizard-progress');
  const body = document.getElementById('wizard-body');
  if (progress) progress.innerHTML = renderProgress();
  if (body) {
    body.innerHTML = `<div class="wizard-content">${renderCurrentStep()}</div>`;
  }
}

function confirmBooking() {
  const name = document.getElementById('guest-name')?.value?.trim();
  const email = document.getElementById('guest-email')?.value?.trim();
  const phone = document.getElementById('guest-phone')?.value?.trim();
  const specialRequests = document.getElementById('guest-requests')?.value?.trim();

  if (!name || !email || !phone) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }

  try {
    const reservation = createReservation({
      tableId: bookingData.tableId,
      date: bookingData.date,
      time: bookingData.time,
      guests: bookingData.guests,
      name,
      email,
      phone,
      specialRequests,
    });

    navigateTo(`/confirmation/${reservation.id}`);
  } catch (err) {
    showToast(err.message, 'error');
  }
}
