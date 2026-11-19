'use strict';
const db = require('./_lib/db');
const daraja = require('./_lib/daraja');
const orders = require('./_lib/orders');
const { limited, clientIp } = require('./_lib/ratelimit');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (limited('ps:' + clientIp(req), 120, 10 * 60 * 1000)) return res.status(429).json({ ok: false, status: 'error', message: 'Too many requests.' });
  const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
  const id = String(q.order || ''), token = String(q.t || '');
  if (!/^[0-9a-f-]{36}$/i.test(id) || !token) return res.status(400).json({ ok: false, status: 'error', message: 'Invalid request.' });
  try {
    const found = await db.select('orders', 'id=eq.' + id);
    let order = found && found[0];
    if (!order || order.poll_token !== token) return res.status(404).json({ ok: false, status: 'error', message: 'Order not found.' });

    if (order.status === 'pending') {
      const age = Date.now() - new Date(order.created_at).getTime();
      if (age > 20000 && order.checkout_request_id) { // callback is late: ask Safaricom directly
        try {
          const r = await daraja.stkQuery(order.checkout_request_id);
          if (r.state === 'paid') await orders.finalizePaid(order, null);
          else if (r.state === 'failed') await orders.markUnpaid(order, r.code === 1032 ? 'cancelled' : 'failed', r.code, r.desc);
        } catch (e) { console.error('STK query error:', e.message); }
      }
      if (age > 5 * 60 * 1000) await orders.markUnpaid(order, 'expired', null, 'No confirmation received');
      order = (await db.select('orders', 'id=eq.' + id))[0];
    }
    if (order.status === 'paid') {
      if (order.kind === 'donation' || order.kind === 'merch') {
        return res.status(200).json({ ok: true, status: 'paid', kind: order.kind, ref: orders.refOf(order), amount: order.amount, receipt: order.mpesa_receipt });
      }
      const t = (await db.select('tickets', 'order_id=eq.' + id))[0];
      return res.status(200).json({ ok: true, status: 'paid', kind: 'tickets', ticket: t ? orders.publicTicket(t) : null });
    }
    if (order.status === 'pending') return res.status(200).json({ ok: true, status: 'pending' });
    return res.status(200).json({ ok: true, status: order.status, message: order.status === 'expired' ? 'We did not receive a payment confirmation. If money left your M-Pesa, please contact us on WhatsApp +254 748 432360 with your M-Pesa message.' : daraja.reason(order.result_code) });
  } catch (e) {
    console.error('Status error:', e.message);
    return res.status(500).json({ ok: false, status: 'error', message: 'Could not check the payment right now.' });
  }
};
