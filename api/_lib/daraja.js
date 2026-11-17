'use strict';
// Safaricom Daraja (M-Pesa Express / STK Push). Works for Till (Buy Goods) and Paybill.
const BASES = { sandbox: 'https://sandbox.safaricom.co.ke', production: 'https://api.safaricom.co.ke' };
const mode = () => (process.env.MPESA_ENV === 'production' ? 'production' : 'sandbox');
const must = (k) => { const v = String(process.env[k] || '').trim(); if (!v) throw new Error(k + ' is not set'); return v; };

// Daraja timestamp: YYYYMMDDHHmmss (Nairobi time)
const stamp = () => new Date(Date.now() + 3 * 3600e3).toISOString().replace(/[-:T]/g, '').slice(0, 14);
const password = (ts) => Buffer.from(must('MPESA_SHORTCODE') + must('MPESA_PASSKEY') + ts).toString('base64');

function msisdn(p) { // 0712..., +254712..., 254712... -> 254712...
  let d = String(p || '').replace(/\D/g, '');
  if (d.startsWith('0')) d = '254' + d.slice(1);
  if (d.length === 9) d = '254' + d;
  return /^254[17]\d{8}$/.test(d) ? d : null;
}
async function token() {
  const auth = Buffer.from(must('MPESA_CONSUMER_KEY') + ':' + must('MPESA_CONSUMER_SECRET')).toString('base64');
  const r = await fetch(BASES[mode()] + '/oauth/v1/generate?grant_type=client_credentials', { headers: { Authorization: 'Basic ' + auth } });
  if (!r.ok) throw new Error('Daraja token request failed (' + r.status + '). Check the consumer key and secret.');
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) throw new Error('Daraja did not return an access token: ' + JSON.stringify(j).slice(0, 150));
  return j.access_token;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function stkPush({ amount, phone, reference, desc, callbackUrl }) {
  const send = async () => {
    const t = await token();
    const ts = stamp();
    const body = {
      BusinessShortCode: must('MPESA_SHORTCODE'),
      Password: password(ts),
      Timestamp: ts,
      TransactionType: process.env.MPESA_TRANSACTION_TYPE || (mode() === 'production' ? 'CustomerBuyGoodsOnline' : 'CustomerPayBillOnline'),
      Amount: Math.round(amount),
      PartyA: phone,
      PartyB: String(process.env.MPESA_PARTYB || must('MPESA_SHORTCODE')).trim(),
      PhoneNumber: phone,
      CallBackURL: callbackUrl,
      AccountReference: String(reference).slice(0, 12),
      TransactionDesc: String(desc).slice(0, 13),
    };
    const r = await fetch(BASES[mode()] + '/mpesa/stkpush/v1/processrequest', {
      method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    return { r, j: await r.json().catch(() => ({})) };
  };
  let { r, j } = await send();
  const badToken = (x) => /invalid access token/i.test(JSON.stringify(x.j));
  if (!r.ok && badToken({ j })) { await wait(1500); ({ r, j } = await send()); } // Safaricom's sandbox sometimes needs a second try
  if (!r.ok || j.ResponseCode !== '0') {
    let msg = j.errorMessage || j.ResponseDescription || String(r.status);
    if (badToken({ j })) msg += ' (' + (j.errorCode || 'no code') + '): the Daraja app behind these keys is not allowed to use M-PESA Express. Create a new Daraja app with M-PESA Express ticked and use its key and secret.';
    throw new Error('STK push failed: ' + msg);
  }
  return { merchantRequestId: j.MerchantRequestID, checkoutRequestId: j.CheckoutRequestID };
}
// Asks Safaricom what happened to a prompt (used if the callback is late).
async function stkQuery(checkoutRequestId) {
  const t = await token();
  const ts = stamp();
  const r = await fetch(BASES[mode()] + '/mpesa/stkpushquery/v1/query', {
    method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
    body: JSON.stringify({ BusinessShortCode: must('MPESA_SHORTCODE'), Password: password(ts), Timestamp: ts, CheckoutRequestID: checkoutRequestId }),
  });
  const j = await r.json().catch(() => ({}));
  if (j.ResultCode === undefined || j.ResultCode === null) return { state: 'pending' }; // still being processed
  const code = Number(j.ResultCode);
  return { state: code === 0 ? 'paid' : 'failed', code, desc: j.ResultDesc };
}
function reason(code) {
  return ({
    1: 'The M-Pesa balance was not enough. Please top up and try again.',
    1032: 'The payment was cancelled on your phone.',
    1037: 'The M-Pesa prompt timed out. Please try again and enter your PIN within a minute.',
    2001: 'The M-Pesa PIN was incorrect. Please try again.',
  })[Number(code)] || 'The payment was not completed. You have not been charged unless you received an M-Pesa confirmation message.';
}
module.exports = { msisdn, stkPush, stkQuery, reason, token, mode };
