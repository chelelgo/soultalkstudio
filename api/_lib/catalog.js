'use strict';
// Prices and events live on the server, so a visitor can never change what they pay.
// Keep this in step with the events shown on the website (js/app.js, EV array).
const EVENTS = {
  3: { title: 'Soul Talk Edition 03: Healing Out Loud', venue: 'Nairobi, Kenya', date: '2026-12-12T15:00', cap: 80 },
};
const TIERS = { 'Early Bird': 1000, 'Standard Seat': 1500, 'Sponsor-a-Seat': 2000, 'Free Community Pass': 0 };
// Merchandise: keep names, prices and sizes in step with the Merchandise page (js/app.js).
const SIZES = ['S', 'M', 'L', 'XL'];
const PRODUCTS = {
  tee: { name: '“Safe Space” Heavyweight Oversized Tee (Black)', price: 2200, sizes: SIZES },
  hoodie: { name: '“Meaningful Conversations” Embroidered Hoodie (Black)', price: 3800, sizes: SIZES },
  tote: { name: '“Come As You Are” Canvas Tote Bag', price: 1200, sizes: null },
  cap: { name: 'Soul Talk Trucker Cap (Black, One Size)', price: 1500, sizes: null },
};
const DONATION = { min: 50, max: 150000 };
module.exports = { EVENTS, TIERS, PRODUCTS, DONATION };
