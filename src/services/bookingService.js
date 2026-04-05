import { TABLES } from '../data/restaurant.js';

const STORAGE_KEY = 'lmd_reservations';

function getAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save(reservations) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
}

/**
 * Generate a unique 8-char confirmation code
 */
function generateId() {
  return 'LMD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

/**
 * Get all reservations
 */
export function getAllReservations() {
  return getAll();
}

/**
 * Get reservations for a specific date
 */
export function getReservationsForDate(date) {
  return getAll().filter(r => r.date === date);
}

/**
 * Get available tables for a given date, time, and guest count
 */
export function getAvailableTables(date, time, guests) {
  const reserved = getAll()
    .filter(r => r.date === date && r.time === time && r.status !== 'cancelled')
    .map(r => r.tableId);

  return TABLES.map(table => ({
    ...table,
    available: !reserved.includes(table.id) && table.capacity >= guests,
    reserved: reserved.includes(table.id),
  }));
}

/**
 * Create a new reservation
 */
export function createReservation({ tableId, date, time, guests, name, email, phone, specialRequests }) {
  const reservations = getAll();
  const table = TABLES.find(t => t.id === tableId);

  // Check if table is still available
  const conflict = reservations.find(
    r => r.tableId === tableId && r.date === date && r.time === time && r.status !== 'cancelled'
  );

  if (conflict) {
    throw new Error('This table has already been reserved for the selected time.');
  }

  const reservation = {
    id: generateId(),
    tableId,
    tableLabel: table.label,
    tableSection: table.section,
    tableCapacity: table.capacity,
    date,
    time,
    guests,
    name,
    email,
    phone,
    specialRequests: specialRequests || '',
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  reservations.push(reservation);
  save(reservations);
  return reservation;
}

/**
 * Update reservation status
 */
export function updateReservationStatus(id, status) {
  const reservations = getAll();
  const idx = reservations.findIndex(r => r.id === id);
  if (idx === -1) throw new Error('Reservation not found');
  reservations[idx].status = status;
  save(reservations);
  return reservations[idx];
}

/**
 * Delete a reservation
 */
export function deleteReservation(id) {
  const reservations = getAll().filter(r => r.id !== id);
  save(reservations);
}

/**
 * Get stats for a given date
 */
export function getStats(date) {
  const all = getAll();
  const forDate = date ? all.filter(r => r.date === date) : all;
  const confirmed = forDate.filter(r => r.status === 'confirmed');
  const completed = forDate.filter(r => r.status === 'completed');
  const cancelled = forDate.filter(r => r.status === 'cancelled');
  const totalGuests = confirmed.reduce((sum, r) => sum + r.guests, 0);

  return {
    total: forDate.length,
    confirmed: confirmed.length,
    completed: completed.length,
    cancelled: cancelled.length,
    totalGuests,
    occupancy: Math.round((confirmed.length / TABLES.length) * 100),
  };
}
