import { RESTAURANT } from '../data/restaurant.js';

export function renderHome() {
  return `
    <section class="hero">
      <div class="hero-bg"></div>
      <div class="hero-content">
        <div class="hero-text">
          <div class="hero-badge">
            <span>★</span> Michelin Starred Experience
          </div>
          <h1 class="hero-title">
            Where Every Meal<br/>Becomes a <span class="accent">Masterpiece</span>
          </h1>
          <p class="hero-desc">
            ${RESTAURANT.description}
          </p>
          <div class="hero-actions">
            <a href="#/book" class="btn btn-primary btn-lg" id="hero-book-btn">
              Reserve Your Table ✦
            </a>
            <a href="#/dashboard" class="btn btn-secondary btn-lg" id="hero-dash-btn">
              Owner Dashboard
            </a>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-card-stack">
            <div class="hero-info-card">
              <div class="floating-badge">Open Now</div>
              <div class="info-card-header">
                <div class="info-card-icon">🍽</div>
                <div>
                  <div class="info-card-title">${RESTAURANT.name}</div>
                  <div class="info-card-subtitle">${RESTAURANT.tagline}</div>
                </div>
              </div>
              <div class="info-card-details">
                <div class="info-detail">
                  <span class="info-detail-icon">📍</span>
                  <span class="info-detail-text">${RESTAURANT.address}</span>
                </div>
                <div class="info-detail">
                  <span class="info-detail-icon">🕐</span>
                  <span class="info-detail-text">Open Daily: ${RESTAURANT.hours.open} — ${RESTAURANT.hours.close}</span>
                </div>
                <div class="info-detail">
                  <span class="info-detail-icon">📞</span>
                  <span class="info-detail-text">${RESTAURANT.phone}</span>
                </div>
                <div class="info-detail">
                  <span class="info-detail-icon">✉</span>
                  <span class="info-detail-text">${RESTAURANT.email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="features-section">
      <div class="text-center">
        <h2 class="section-heading">Why Choose <span class="accent">${RESTAURANT.name}</span></h2>
        <p class="section-subtitle">An unforgettable dining experience awaits</p>
      </div>
      <div class="features-grid">
        ${RESTAURANT.features.map(f => `
          <div class="feature-card">
            <span class="feature-icon">${f.icon}</span>
            <h3 class="feature-title">${f.title}</h3>
            <p class="feature-desc">${f.desc}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <section class="cta-section">
      <div class="cta-card">
        <h2 class="cta-title">Ready for an <span class="text-accent">Extraordinary</span> Evening?</h2>
        <p class="cta-desc">Book your table now and let us create a memorable dining experience for you and your loved ones.</p>
        <a href="#/book" class="btn btn-primary btn-lg" id="cta-book-btn">Make a Reservation</a>
      </div>
    </section>

    <footer class="footer">
      <p>© ${new Date().getFullYear()} ${RESTAURANT.name}. All rights reserved. | Crafted with ✦</p>
    </footer>
  `;
}
