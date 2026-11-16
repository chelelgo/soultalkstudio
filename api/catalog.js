'use strict';
// Prices and events live on the server, so a visitor can never change what they pay.
// Keep this in step with the events shown on the website (js/app.js, EV array).
const EVENTS = {
  3: { title: 'Soul Talk Edition 03: Healing Out Loud', venue: 'Nairobi, Kenya', date: '2026-12-12T15:00', cap: 80 },
};
const TIERS = { 'Early Bird': 1000, 'Standard Seat': 1500, 'Sponsor-a-Seat': 2000, 'Free Community Pass': 0 };
module.exports = { EVENTS, TIERS };
