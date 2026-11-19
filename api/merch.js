'use strict';
const crypto = require('crypto');
const db = require('./_lib/db');
const daraja = require('./_lib/daraja');
const orders = require('./_lib/orders');
const { PRODUCTS } = require('./_lib/catalog');
const { limited, clientIp } = require('./_lib/ratelimit');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed.' }); }
  if (limited('me:' + clientIp(req), 10, 10 * 60 * 1000)) return res.status(429).json({ ok: false, error: 'Too many attempts. Please wait a few minutes and try again.' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object' || !Array.isArray(b.items)) return res.status(400).json({ ok: false, error: 'Invalid request.' });

  // Prices come from the server catalogue, never from the browser.
  const items = [];
  let amount = 0, count = 0;
  for (const it of b.items.slice(0, 20)) {
    const p = PRODUCTS[it && it.sku];
    const qty = Math.floor(Number(it && it.qty));
    if (!p || !(qty >= 1 && qty <= 10)) return res.status(400).json({ ok: false, error: 'Invalid items in your cart.' });
    const size = p.sizes ? txt(it.size, 4) : '';
    if (p.sizes && !p.sizes.includes(size)) return res.status(400).json({ ok: false, error: 'Please choose a size for ' + p.name + '.' });
    items.push({ sku: it.sku, name: p.name, size, qty, price: p.price });
    amount += p.price * qty; count += qty;
  }
  if (!items.length || count > 20) return res.status(400).json({ ok: false, error: 'Your cart is empty or too large.' });
  const c = b.customer || {};
  const customer = { name: txt(c.name, 100), email: txt(c.email, 200).toLowerCase(), phone: txt(c.phone, 30), note: txt(c.note, 300) };
  if (customer.name.length < 2) return res.status(400).json({ ok: false, error: 'Please enter your name.' });
  if (!EMAIL.test(customer.email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  if (customer.note.length < 3) return res.status(400).json({ ok: false, error: 'Please tell us where to deliver, or write Pickup.' });
  const phone = daraja.msisdn(b.pay_phone);
  if (!phone) return res.status(400).json({ ok: false, error: 'Please enter a valid Safaricom number, for example 0712345678.' });
  if (!orders.mpesaConfigured()) return res.status(503).json({ ok: false, error: 'Payments are not available right now. Please try again later.' });
  try {
    const order = await db.insert('orders', { kind: 'merch', items, amount, attendee: customer, pay_phone: phone, status: 'pending', poll_token: crypto.randomBytes(16).toString('hex') });
    if (!(await orders.startMpesa(order, phone, req, 'SoulTalkShop'))) return res.status(502).json({ ok: false, error: 'We could not send the M-Pesa prompt. Please check your number and try again.' });
    return res.status(200).json({ ok: true, status: 'pending', order_id: order.id, token: order.poll_token });
  } catch (e) {
    console.error('Merch order error:', e.message);
    return res.status(500).json({ ok: false, error: 'Something went wrong on our side. Please try again.' });
  }
};
