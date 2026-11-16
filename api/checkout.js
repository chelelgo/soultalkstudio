'use strict';
const crypto = require('crypto');
const db = require('./_lib/db');
const daraja = require('./_lib/daraja');
const orders = require('./_lib/orders');
const { EVENTS, TIERS } = require('./_lib/catalog');
const { limited, clientIp } = require('./_lib/ratelimit');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed.' }); }
  if (limited('co:' + clientIp(req), 10, 10 * 60 * 1000)) return res.status(429).json({ ok: false, error: 'Too many attempts. Please wait a few minutes and try again.' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false, error: 'Invalid request.' });

  const eventId = Number(b.event_id);
  const ev = EVENTS[eventId];
  if (!ev) return res.status(400).json({ ok: false, error: 'This event is not open for tickets.' });
  const items = {};
  let qty = 0, amount = 0;
  for (const [name, q] of Object.entries(b.items && typeof b.items === 'object' ? b.items : {})) {
    const n = Math.floor(Number(q));
    if (!n) continue;
    if (!Object.prototype.hasOwnProperty.call(TIERS, name) || n < 0 || n > 10) return res.status(400).json({ ok: false, error: 'Invalid ticket selection.' });
    items[name] = n; qty += n; amount += TIERS[name] * n;
  }
  if (qty < 1 || qty > 10) return res.status(400).json({ ok: false, error: 'Please choose between 1 and 10 tickets.' });
  const a = b.attendee || {};
  const attendee = { name: txt(a.name, 100), email: txt(a.email, 200).toLowerCase(), phone: txt(a.phone, 30), why: txt(a.why, 1000) };
  if (attendee.name.length < 2) return res.status(400).json({ ok: false, error: 'Please enter your name.' });
  if (!EMAIL.test(attendee.email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });

  try {
    const sold = (await db.select('tickets', 'event_id=eq.' + eventId + '&select=qty')).reduce((s, r) => s + r.qty, 0);
    if (sold + qty > ev.cap) return res.status(409).json({ ok: false, error: 'Sorry, there are not enough seats left for that many tickets.' });

    const base = { kind: 'tickets', event_id: eventId, items, amount, attendee, poll_token: crypto.randomBytes(16).toString('hex') };

    if (amount === 0) { // free RSVP: no payment needed
      const order = await db.insert('orders', { ...base, status: 'paid', paid_at: new Date().toISOString() });
      const ticket = await orders.createTicket(order);
      await orders.notifyTicket(ticket, order);
      return res.status(200).json({ ok: true, status: 'paid', ticket: orders.publicTicket(ticket) });
    }

    const phone = daraja.msisdn(b.pay_phone);
    if (!phone) return res.status(400).json({ ok: false, error: 'Please enter a valid Safaricom number, for example 0712345678.' });
    if (!process.env.MPESA_CONSUMER_KEY || !process.env.MPESA_CONSUMER_SECRET || !process.env.MPESA_SHORTCODE || !process.env.MPESA_PASSKEY || !process.env.MPESA_CALLBACK_SECRET) {
      console.error('M-Pesa is not configured');
      return res.status(503).json({ ok: false, error: 'Payments are not available right now. Please try again later or contact us on WhatsApp +254 748 432360.' });
    }
    const order = await db.insert('orders', { ...base, pay_phone: phone, status: 'pending' });
    const site = process.env.SITE_URL || 'https://' + req.headers.host;
    try {
      const stk = await daraja.stkPush({
        amount, phone, reference: 'SoulTalk', desc: 'Soul Talk',
        callbackUrl: site.replace(/\/$/, '') + '/api/payment-callback?k=' + encodeURIComponent(process.env.MPESA_CALLBACK_SECRET),
      });
      await db.update('orders', 'id=eq.' + order.id, { checkout_request_id: stk.checkoutRequestId, merchant_request_id: stk.merchantRequestId });
    } catch (e) {
      console.error('STK push error:', e.message);
      await orders.markUnpaid(order, 'failed', null, e.message.slice(0, 200));
      return res.status(502).json({ ok: false, error: 'We could not send the M-Pesa prompt. Please check your number and try again.' });
    }
    return res.status(200).json({ ok: true, status: 'pending', order_id: order.id, token: order.poll_token });
  } catch (e) {
    console.error('Checkout error:', e.message);
    return res.status(500).json({ ok: false, error: 'Something went wrong on our side. Please try again.' });
  }
};
