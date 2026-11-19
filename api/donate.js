'use strict';
const crypto = require('crypto');
const db = require('./_lib/db');
const daraja = require('./_lib/daraja');
const orders = require('./_lib/orders');
const { DONATION } = require('./_lib/catalog');
const { limited, clientIp } = require('./_lib/ratelimit');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed.' }); }
  if (limited('do:' + clientIp(req), 10, 10 * 60 * 1000)) return res.status(429).json({ ok: false, error: 'Too many attempts. Please wait a few minutes and try again.' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false, error: 'Invalid request.' });

  const amount = Math.floor(Number(b.amount));
  if (!(amount >= DONATION.min && amount <= DONATION.max)) return res.status(400).json({ ok: false, error: 'Please choose an amount between KES ' + DONATION.min + ' and KES ' + DONATION.max.toLocaleString('en-KE') + '.' });
  const d = b.donor || {};
  const donor = { name: txt(d.name, 100), email: txt(d.email, 200).toLowerCase() };
  if (donor.email && !EMAIL.test(donor.email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email address or leave it empty.' });
  const phone = daraja.msisdn(b.pay_phone);
  if (!phone) return res.status(400).json({ ok: false, error: 'Please enter a valid Safaricom number, for example 0712345678.' });
  if (!orders.mpesaConfigured()) return res.status(503).json({ ok: false, error: 'Payments are not available right now. Please try again later.' });
  try {
    const order = await db.insert('orders', { kind: 'donation', items: {}, amount, attendee: donor, pay_phone: phone, status: 'pending', poll_token: crypto.randomBytes(16).toString('hex') });
    if (!(await orders.startMpesa(order, phone, req, 'SoulTalkGift'))) return res.status(502).json({ ok: false, error: 'We could not send the M-Pesa prompt. Please check your number and try again.' });
    return res.status(200).json({ ok: true, status: 'pending', order_id: order.id, token: order.poll_token });
  } catch (e) {
    console.error('Donation error:', e.message);
    return res.status(500).json({ ok: false, error: 'Something went wrong on our side. Please try again.' });
  }
};
