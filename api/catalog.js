'use strict';
// Prices and events live on the server, so a visitor can never change what they pay.
// Keep this in step with the events shown on the website (js/app.js, EV array).
const EVENTS = {
  3: { title: 'Soul Talk Edition 03: Healing Out Loud', venue: 'Nairobi, Kenya', date: '2026-12-12T15:00', cap: 80 },
};
const TIERS = { 'Advance ticket': 1000, 'Sponsor-a-Seat': 800, 'Community Pass': 250 };
module.exports = { EVENTS, TIERS };
