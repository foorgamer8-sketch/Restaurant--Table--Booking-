export const RESTAURANT = {
  name: 'La Maison Dorée',
  tagline: 'Fine Dining Reimagined',
  description: 'Experience the art of fine dining in an atmosphere of timeless elegance. Our culinary masters craft each dish with passion, using only the finest seasonal ingredients.',
  phone: '+1 (555) 234-5678',
  email: 'reservations@lamaisondoree.com',
  address: '42 Rue de la Gastronomie, New York, NY 10012',
  hours: {
    open: '11:00',
    close: '23:00',
  },
  features: [
    { icon: '🍷', title: 'Award-Winning Wine', desc: 'Curated collection of 200+ fine wines' },
    { icon: '👨‍🍳', title: 'Master Chefs', desc: 'Michelin-starred culinary excellence' },
    { icon: '🌿', title: 'Fresh & Local', desc: 'Farm-to-table seasonal ingredients' },
    { icon: '🎵', title: 'Live Music', desc: 'Jazz evenings every Friday & Saturday' },
  ],
};

export const TIME_SLOTS = [
  '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM',
  '1:00 PM',  '1:30 PM',
  '2:00 PM',  '2:30 PM',
  '5:00 PM',  '5:30 PM',
  '6:00 PM',  '6:30 PM',
  '7:00 PM',  '7:30 PM',
  '8:00 PM',  '8:30 PM',
  '9:00 PM',  '9:30 PM',
  '10:00 PM',
];

/**
 * Table layout for the restaurant floor plan.
 * Each table has an id, label, capacity, shape, and grid position.
 */
export const TABLES = [
  { id: 1,  label: 'T1',  capacity: 2, shape: 'round',  gridRow: 1, gridCol: 1, section: 'Window' },
  { id: 2,  label: 'T2',  capacity: 2, shape: 'round',  gridRow: 1, gridCol: 2, section: 'Window' },
  { id: 3,  label: 'T3',  capacity: 4, shape: 'square', gridRow: 1, gridCol: 3, section: 'Window' },
  { id: 4,  label: 'T4',  capacity: 4, shape: 'square', gridRow: 1, gridCol: 4, section: 'Window' },
  { id: 5,  label: 'T5',  capacity: 6, shape: 'rect',   gridRow: 2, gridCol: 1, section: 'Main Hall' },
  { id: 6,  label: 'T6',  capacity: 4, shape: 'square', gridRow: 2, gridCol: 2, section: 'Main Hall' },
  { id: 7,  label: 'T7',  capacity: 4, shape: 'square', gridRow: 2, gridCol: 3, section: 'Main Hall' },
  { id: 8,  label: 'T8',  capacity: 6, shape: 'rect',   gridRow: 2, gridCol: 4, section: 'Main Hall' },
  { id: 9,  label: 'T9',  capacity: 2, shape: 'round',  gridRow: 3, gridCol: 1, section: 'Terrace' },
  { id: 10, label: 'T10', capacity: 8, shape: 'rect',   gridRow: 3, gridCol: 2, section: 'Terrace' },
  { id: 11, label: 'T11', capacity: 4, shape: 'square', gridRow: 3, gridCol: 3, section: 'Terrace' },
  { id: 12, label: 'T12', capacity: 2, shape: 'round',  gridRow: 3, gridCol: 4, section: 'Terrace' },
];

export const OWNER_PIN = '1234';
