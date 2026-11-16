'use strict';
const crypto = require('crypto');
const db = require('./_lib/db');
const daraja = require('./_lib/daraja');
const orders = require('./_lib/orders');

const ack = { ResultCode: 0, ResultDesc: 'Accepted' };
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const secret = process.env.MPESA_CALLBACK_SECRET;
  const key = (req.query && req.query.k) || new URL(req.url, 'http://x').searchParams.get('k') || '';
  if (!secret || !same(key, secret)) return res.status(403).json({ error: 'Forbidden' });

  try {
    let b = req.body;
    if (typeof b === 'string') b = JSON.parse(b);
    const cb = b && b.Body && b.Body.stkCallback;
    if (!cb || !cb.CheckoutRequestID) return res.status(200).json(ack);
    const found = await db.select('orders', 'checkout_request_id=eq.' + encodeURIComponent(cb.CheckoutRequestID));
    const order = found && found[0];
    if (!order || order.status !== 'pending') return res.status(200).json(ack); // unknown or already handled

    const code = Number(cb.ResultCode);
    if (code === 0) {
      const meta = {};
      ((cb.CallbackMetadata && cb.CallbackMetadata.Item) || []).forEach((i) => { meta[i.Name] = i.Value; });
      if (Number(meta.Amount) !== Number(order.amount)) {
        await orders.markUnpaid(order, 'failed', 0, 'Amount mismatch: paid ' + meta.Amount + ', expected ' + order.amount);
        await orders.alertOrg('Check an M-Pesa payment manually', ['Amount mismatch on order ' + order.id, 'Expected KES ' + order.amount + ', received KES ' + meta.Amount, 'M-Pesa receipt: ' + meta.MpesaReceiptNumber]);
      } else {
        await orders.finalizePaid(order, meta.MpesaReceiptNumber);
      }
    } else {
      await orders.markUnpaid(order, code === 1032 ? 'cancelled' : 'failed', code, cb.ResultDesc);
    }
  } catch (e) {
    console.error('M-Pesa callback error:', e.message);
  }
  return res.status(200).json(ack); // always acknowledge so Safaricom does not keep retrying
};
