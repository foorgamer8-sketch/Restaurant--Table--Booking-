import './styles/base.css';
import './styles/components.css';
import './styles/home.css';
import './styles/booking.css';
import './styles/confirmation.css';
import './styles/dashboard.css';

import { renderHome } from './pages/home.js';
import { renderBooking, initBookingListeners } from './pages/booking.js';
import { renderConfirmation, initConfirmationEffects } from './pages/confirmation.js';
import { renderDashboard, initDashboardListeners } from './pages/dashboard.js';

const pageContent = document.getElementById('page-content');
const navLinks = document.querySelectorAll('.nav-link');
const navToggle = document.getElementById('nav-toggle');
const navLinksContainer = document.getElementById('nav-links');

// ── Toast System ──
const toastContainer = document.createElement('div');
toastContainer.className = 'toast-container';
document.body.appendChild(toastContainer);

export function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ── Router ──
function getRoute() {
  const hash = window.location.hash.slice(1) || '/';
  return hash;
}

function route() {
  const path = getRoute();

  // Update active nav
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.dataset.page === 'home' && path === '/') link.classList.add('active');
    if (link.dataset.page === 'booking' && path.startsWith('/book')) link.classList.add('active');
    if (link.dataset.page === 'dashboard' && path.startsWith('/dashboard')) link.classList.add('active');
  });

  // Close mobile nav
  navLinksContainer.classList.remove('open');

  // Render page
  if (path === '/') {
    pageContent.innerHTML = renderHome();
  } else if (path === '/book') {
    pageContent.innerHTML = renderBooking();
    initBookingListeners();
  } else if (path.startsWith('/confirmation/')) {
    const id = path.split('/confirmation/')[1];
    pageContent.innerHTML = renderConfirmation(id);
    initConfirmationEffects();
  } else if (path === '/dashboard') {
    pageContent.innerHTML = renderDashboard();
    initDashboardListeners();
  } else {
    pageContent.innerHTML = renderHome();
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function navigateTo(path) {
  window.location.hash = path;
}

// ── Mobile Nav Toggle ──
navToggle.addEventListener('click', () => {
  navLinksContainer.classList.toggle('open');
});

// Close mobile nav on link click
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinksContainer.classList.remove('open');
  });
});

// ── Nav Scroll Effect ──
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const nav = document.getElementById('main-nav');
  const currentScroll = window.scrollY;

  if (currentScroll > 50) {
    nav.style.background = 'rgba(10, 10, 15, 0.95)';
    nav.style.boxShadow = '0 2px 20px rgba(0,0,0,0.3)';
  } else {
    nav.style.background = 'rgba(10, 10, 15, 0.8)';
    nav.style.boxShadow = 'none';
  }

  lastScroll = currentScroll;
});

// ── Init ──
window.addEventListener('hashchange', route);
route();
