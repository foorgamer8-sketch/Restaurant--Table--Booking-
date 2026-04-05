import { getAllReservations } from '../services/bookingService.js';

export function renderConfirmation(reservationId) {
  const reservations = getAllReservations();
  const r = reservations.find(res => res.id === reservationId);

  if (!r) {
    return `
      <div class="confirmation-page page-enter">
        <div class="confirmation-container">
          <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <h2>Reservation Not Found</h2>
            <p class="mt-4" style="color:var(--text-secondary)">This reservation may have been removed or the link is invalid.</p>
            <a href="#/book" class="btn btn-primary mt-6">Make a New Reservation</a>
          </div>
        </div>
      </div>
    `;
  }

  const dateFormatted = new Date(r.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return `
    <div class="confetti-container" id="confetti-container"></div>
    <div class="confirmation-page page-enter">
      <div class="confirmation-container">
        <div class="success-animation">
          <div class="success-circle">
            <span class="success-check">✓</span>
          </div>
          <h1 class="success-title">Reservation Confirmed!</h1>
          <p class="success-subtitle">Your table is reserved, ${r.name.split(' ')[0]}. We can't wait to see you!</p>
        </div>

        <div class="confirmation-card">
          <div class="conf-id">🎟 ${r.id}</div>

          <div class="conf-details">
            <div class="conf-item">
              <div class="conf-item-label">Guest</div>
              <div class="conf-item-value">${r.name}</div>
            </div>
            <div class="conf-item">
              <div class="conf-item-label">Party Size</div>
              <div class="conf-item-value">${r.guests} Guest${r.guests > 1 ? 's' : ''}</div>
            </div>
            <div class="conf-item">
              <div class="conf-item-label">Date</div>
              <div class="conf-item-value">${dateFormatted}</div>
            </div>
            <div class="conf-item">
              <div class="conf-item-label">Time</div>
              <div class="conf-item-value">${r.time}</div>
            </div>
            <div class="conf-item">
              <div class="conf-item-label">Table</div>
              <div class="conf-item-value">${r.tableLabel} — ${r.tableSection}</div>
            </div>
            <div class="conf-item">
              <div class="conf-item-label">Status</div>
              <div class="conf-item-value" style="color:var(--success)">✓ Confirmed</div>
            </div>
            ${r.specialRequests ? `
              <div class="conf-item full-width">
                <div class="conf-item-label">Special Requests</div>
                <div class="conf-item-value">${r.specialRequests}</div>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="conf-actions">
          <a href="#/book" class="btn btn-secondary">Book Another Table</a>
          <a href="#/" class="btn btn-primary">Back to Home</a>
        </div>
      </div>
    </div>
  `;
}

export function initConfirmationEffects() {
  const container = document.getElementById('confetti-container');
  if (!container) return;

  const colors = ['#d4a843', '#f0c75e', '#34d399', '#60a5fa', '#f87171', '#a78bfa'];

  for (let i = 0; i < 60; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.random() * 8 + 6;
    const shape = Math.random() > 0.5 ? '50%' : '2px';

    confetti.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: ${shape};
      animation-duration: ${Math.random() * 2 + 2}s;
      animation-delay: ${Math.random() * 0.8}s;
      opacity: ${Math.random() * 0.6 + 0.4};
    `;

    container.appendChild(confetti);
  }

  setTimeout(() => {
    if (container) container.remove();
  }, 4000);
}
