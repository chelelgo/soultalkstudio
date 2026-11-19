'use strict';
const crypto = require('crypto');
const db = require('./db');
const mailer = require('./mailer');
const daraja = require('./daraja');
const T = require('./templates');
const { ticketEmail, ticketOrgEmail, alertEmail } = T;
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
const refOf = (o) => (o.kind === 'donation' ? 'SD-' : o.kind === 'merch' ? 'SM-' : 'ST-') + String(o.id).slice(0, 8).toUpperCase();
async function sendAll(mails) {
  const results = await Promise.allSettled(mails.filter((m) => m.to).map((m) => mailer.sendMail(m)));
  results.forEach((r) => { if (r.status === 'rejected') console.error('Email error:', r.reason && r.reason.message); });
}
// Flips a pending order to paid exactly once, then does what that kind of order needs.
async function finalizePaid(order, receipt) {
  const rows = await db.update('orders', 'id=eq.' + order.id + '&status=eq.pending',
    { status: 'paid', mpesa_receipt: receipt || null, paid_at: new Date().toISOString(), result_code: 0, result_desc: 'Paid' });
  if (!rows || !rows.length) return null; // already handled by the callback or the status check
  const paid = rows[0];
  if (paid.kind === 'donation') { await sendAll([T.donationEmail(paid, refOf(paid)), T.donationOrgEmail(paid, refOf(paid))]); return { kind: 'donation' }; }
  if (paid.kind === 'merch') { await sendAll([T.merchEmail(paid, refOf(paid)), T.merchOrgEmail(paid, refOf(paid))]); return { kind: 'merch' }; }
  const ticket = await createTicket(paid);
  await notifyTicket(ticket, paid);
  return ticket;
}
const mpesaConfigured = () => ['MPESA_CONSUMER_KEY', 'MPESA_CONSUMER_SECRET', 'MPESA_SHORTCODE', 'MPESA_PASSKEY', 'MPESA_CALLBACK_SECRET'].every((k) => process.env[k]);
// Sends the M-Pesa prompt for an order that is already saved as pending.
async function startMpesa(order, phone, req, reference) {
  const site = (process.env.SITE_URL || 'https://' + req.headers.host).replace(/\/$/, '');
  try {
    const stk = await daraja.stkPush({ amount: order.amount, phone, reference, desc: 'Soul Talk',
      callbackUrl: site + '/api/payment-callback?k=' + encodeURIComponent(process.env.MPESA_CALLBACK_SECRET) });
    await db.update('orders', 'id=eq.' + order.id, { checkout_request_id: stk.checkoutRequestId, merchant_request_id: stk.merchantRequestId });
    return true;
  } catch (e) {
    console.error('STK push error:', e.message);
    await markUnpaid(order, 'failed', null, e.message.slice(0, 200));
    return false;
  }
}
async function markUnpaid(order, status, code, desc) {
  await db.update('orders', 'id=eq.' + order.id + '&status=eq.pending', { status, result_code: code == null ? null : Number(code), result_desc: desc || null });
}
async function alertOrg(subject, lines) {
  try { await mailer.sendMail(alertEmail(subject, lines)); } catch (e) { console.error('Alert email error:', e.message); }
}
module.exports = { finalizePaid, markUnpaid, createTicket, publicTicket, notifyTicket, alertOrg, tierText, totalQty, refOf, mpesaConfigured, startMpesa };
