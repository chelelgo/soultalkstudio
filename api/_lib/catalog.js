'use strict';
// Prices and events live on the server, so a visitor can never change what they pay.
// Keep this in step with the events shown on the website (js/app.js, EV array).
const EVENTS = {
  3: { title: 'Soul Talk Edition 03: Healing Out Loud', venue: 'Nairobi, Kenya', date: '2026-12-12T15:00', cap: 300 },
};
const TIERS = { 'Advance ticket': 500, 'Sponsor-a-Seat': 800, 'Community Pass': 250 };
// Merchandise: keep names, prices and sizes in step with the Merchandise page (js/app.js).
const SIZES = ['S', 'M', 'L', 'XL'];
const PRODUCTS = {
  tee: { name: '“Soul Talk Studio” Heavyweight Oversized Tee (Black)', price: 1200, sizes: SIZES },
  hoodie: { name: '“Soul Talk Studio” Embroidered Hoodie (Black)', price: 2500, sizes: SIZES },
  tote: { name: '“Soul Talk Studio” Canvas Tote Bag', price: 700, sizes: null },
  cap: { name: 'Soul Talk Trucker Cap (Black, One Size)', price: 800, sizes: null },
};
const DONATION = { min: 1, max: 500000 };
module.exports = { EVENTS, TIERS, PRODUCTS, DONATION };
