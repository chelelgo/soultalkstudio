'use strict';
const crypto = require('crypto');
const db = require('./db');
const mailer = require('./mailer');
const { ticketEmail, ticketOrgEmail, alertEmail } = require('./templates');
const { EVENTS } = require('./catalog');

const tierText = (items) => Object.entries(items).filter(([, q]) => q > 0).map(([n, q]) => q + '× ' + n).join(', ');
const totalQty = (items) => Object.values(items).reduce((a, b) => a + b, 0);

async function createTicket(order) {
  const ev = EVENTS[order.event_id];
  for (let i = 0; i < 6; i++) {
    const row = {
      id: 'ST-2026-' + crypto.randomInt(10000, 99999),
      order_id: order.id, event_id: order.event_id, event_title: ev.title, venue: ev.venue, event_date: ev.date,
      attendee_name: order.attendee.name, attendee_email: order.attendee.email, attendee_phone: order.attendee.phone || null,
      tier: tierText(order.items), qty: totalQty(order.items), amount: order.amount,
    };
    try { return await db.insert('tickets', row); } catch (e) { if (e.status !== 409) throw e; }
  }
  throw new Error('Could not generate a unique ticket ID');
}
const publicTicket = (t) => ({ id: t.id, title: t.event_title, venue: t.venue, date: t.event_date, name: t.attendee_name, email: t.attendee_email, qty: t.qty, total: t.amount, tier: t.tier });

async function notifyTicket(ticket, order) {
  const results = await Promise.allSettled([mailer.sendMail(ticketEmail(ticket, order)), mailer.sendMail(ticketOrgEmail(ticket, order))]);
  results.forEach((r) => { if (r.status === 'rejected') console.error('Ticket email error:', r.reason && r.reason.message); });
}
// Flips a pending order to paid exactly once, then issues the ticket and sends the emails.
async function finalizePaid(order, receipt) {
  const rows = await db.update('orders', 'id=eq.' + order.id + '&status=eq.pending',
    { status: 'paid', mpesa_receipt: receipt || null, paid_at: new Date().toISOString(), result_code: 0, result_desc: 'Paid' });
  if (!rows || !rows.length) return null; // already handled by the callback or the status check
  const paid = rows[0];
  const ticket = await createTicket(paid);
  await notifyTicket(ticket, paid);
  return ticket;
}
async function markUnpaid(order, status, code, desc) {
  await db.update('orders', 'id=eq.' + order.id + '&status=eq.pending', { status, result_code: code == null ? null : Number(code), result_desc: desc || null });
}
async function alertOrg(subject, lines) {
  try { await mailer.sendMail(alertEmail(subject, lines)); } catch (e) { console.error('Alert email error:', e.message); }
}
module.exports = { finalizePaid, markUnpaid, createTicket, publicTicket, notifyTicket, alertOrg, tierText, totalQty };
