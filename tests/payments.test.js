'use strict';
Object.assign(process.env, {
  MAIL_DRY_RUN: '1', SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test',
  ORG_NOTIFY_EMAIL: 'edwinkipsang6@gmail.com', GMAIL_USER: 'edwinkipsang6@gmail.com',
  MPESA_ENV: 'sandbox', MPESA_CONSUMER_KEY: 'ck', MPESA_CONSUMER_SECRET: 'cs', MPESA_SHORTCODE: '174379',
  MPESA_PASSKEY: 'pk', MPESA_PARTYB: '174379', MPESA_CALLBACK_SECRET: 'topsecret', SITE_URL: 'https://soultalk.example',
});
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const checkout = require('../api/checkout');
const callback = require('../api/payment-callback');
const status = require('../api/payment-status');
const mailer = require('../api/_lib/mailer');

const tables = { orders: [], tickets: [] };
const stk = [];
let queryResult = { ResultCode: undefined };
const resp = (code, obj) => ({ ok: code < 300, status: code, json: async () => obj, text: async () => JSON.stringify(obj) });
global.fetch = async (url, opts = {}) => {
  if (url.includes('supabase.co/rest/v1/')) {
    const u = new URL(url), table = u.pathname.split('/').pop(), method = opts.method || 'GET';
    const filters = [...u.searchParams.entries()].filter(([k]) => !['select', 'limit', 'order'].includes(k));
    const match = (r) => filters.every(([k, v]) => String(r[k]) === v.replace(/^eq\./, ''));
    if (method === 'POST') {
      const row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...JSON.parse(opts.body) };
      if (table === 'tickets' && tables.tickets.find((t) => t.id === row.id)) return resp(409, { code: '23505' });
      tables[table].push(row); return resp(201, [row]);
    }
    if (method === 'GET') return resp(200, tables[table].filter(match));
    if (method === 'PATCH') { const hit = tables[table].filter(match); hit.forEach((r) => Object.assign(r, JSON.parse(opts.body))); return resp(200, hit); }
  }
  if (url.includes('/oauth/v1/generate')) return resp(200, { access_token: 'tok' });
  if (url.includes('/stkpush/v1/processrequest')) { stk.push(JSON.parse(opts.body)); return resp(200, { ResponseCode: '0', MerchantRequestID: 'm' + stk.length, CheckoutRequestID: 'ws_CO_' + stk.length }); }
  if (url.includes('/stkpushquery')) return resp(200, queryResult);
  throw new Error('unexpected fetch ' + url);
};

let n = 0;
const run = (handler, req) => new Promise((resolve) => {
  const res = { setHeader() {}, status(c) { this.code = c; return this; }, json(o) { resolve({ code: this.code || 200, body: o }); } };
  handler({ method: 'POST', headers: { 'x-forwarded-for': '9.9.9.' + ++n, host: 'h' }, ...req }, res);
});
const attendee = { name: 'Amina Otieno', email: 'amina@example.com', phone: '+254712345678', why: 'Curious' };
const order = (items) => run(checkout, { body: { event_id: 3, items, attendee, pay_phone: '0712345678' } });
const cbBody = (id, code, amount, receipt) => ({ Body: { stkCallback: { MerchantRequestID: 'm', CheckoutRequestID: id, ResultCode: code, ResultDesc: 'x', ...(code === 0 ? { CallbackMetadata: { Item: [{ Name: 'Amount', Value: amount }, { Name: 'MpesaReceiptNumber', Value: receipt }, { Name: 'PhoneNumber', Value: 254712345678 }] } } : {}) } } });
const poll = (id, t) => run(status, { method: 'GET', query: { order: id, t } });

test('free RSVP issues a ticket and sends two emails', async () => {
  mailer.outbox.length = 0;
  const r = await order({ 'Free Community Pass': 2 });
  assert.strictEqual(r.body.status, 'paid');
  assert.match(r.body.ticket.id, /^ST-2026-\d{5}$/);
  assert.strictEqual(r.body.ticket.qty, 2);
  assert.strictEqual(mailer.outbox.length, 2);
  assert.match(mailer.outbox[0].subject, /Your Soul Talk ticket ST-2026-/);
});

test('paid order: server sets the price, sends the STK push, ticket only after confirmation', async () => {
  mailer.outbox.length = 0; stk.length = 0;
  const r = await run(checkout, { body: { event_id: 3, items: { 'Early Bird': 2 }, amount: 1, attendee, pay_phone: '0712345678' } });
  assert.strictEqual(r.body.status, 'pending');
  assert.strictEqual(stk[0].Amount, 2000); // client "amount: 1" is ignored
  assert.strictEqual(stk[0].PartyA, '254712345678');
  assert.strictEqual(stk[0].TransactionType, 'CustomerPayBillOnline');
  assert.ok(stk[0].CallBackURL.startsWith('https://soultalk.example/api/payment-callback?k=topsecret'));
  assert.strictEqual((await poll(r.body.order_id, r.body.token)).body.status, 'pending');
  assert.strictEqual((await poll(r.body.order_id, 'wrong')).code, 404);
  assert.strictEqual(mailer.outbox.length, 0);

  assert.strictEqual((await run(callback, { query: { k: 'nope' }, body: cbBody('ws_CO_1', 0, 2000, 'RC1') })).code, 403);
  await run(callback, { query: { k: 'topsecret' }, body: cbBody('ws_CO_1', 0, 2000, 'QWE123') });
  const p = await poll(r.body.order_id, r.body.token);
  assert.strictEqual(p.body.status, 'paid');
  assert.strictEqual(p.body.ticket.total, 2000);
  assert.strictEqual(mailer.outbox.length, 2);
  assert.ok(mailer.outbox[0].html.includes('QWE123'));
  const before = tables.tickets.length;
  await run(callback, { query: { k: 'topsecret' }, body: cbBody('ws_CO_1', 0, 2000, 'QWE123') }); // duplicate callback
  assert.strictEqual(tables.tickets.length, before);
});

test('wrong amount is not accepted and the organisation is alerted', async () => {
  mailer.outbox.length = 0;
  const r = await order({ 'Standard Seat': 1 });
  await run(callback, { query: { k: 'topsecret' }, body: cbBody('ws_CO_' + stk.length, 0, 1, 'BAD1') });
  assert.strictEqual((await poll(r.body.order_id, r.body.token)).body.status, 'failed');
  assert.match(mailer.outbox[0].subject, /Check an M-Pesa payment manually/);
});

test('cancelled prompt is reported clearly', async () => {
  const r = await order({ 'Early Bird': 1 });
  await run(callback, { query: { k: 'topsecret' }, body: cbBody('ws_CO_' + stk.length, 1032) });
  const p = await poll(r.body.order_id, r.body.token);
  assert.strictEqual(p.body.status, 'cancelled');
  assert.match(p.body.message, /cancelled/);
});

test('late callback: status check asks Safaricom and finalises', async () => {
  mailer.outbox.length = 0;
  const r = await order({ 'Early Bird': 1 });
  tables.orders.find((o) => o.id === r.body.order_id).created_at = new Date(Date.now() - 60000).toISOString();
  queryResult = { ResultCode: '0', ResultDesc: 'ok' };
  const p = await poll(r.body.order_id, r.body.token);
  queryResult = { ResultCode: undefined };
  assert.strictEqual(p.body.status, 'paid');
  assert.strictEqual(mailer.outbox.length, 2);
});

test('rejects bad requests and sold-out events', async () => {
  assert.strictEqual((await order({ 'Hacked Tier': 1 })).code, 400);
  assert.strictEqual((await order({})).code, 400);
  assert.strictEqual((await run(checkout, { body: { event_id: 99, items: { 'Early Bird': 1 }, attendee } })).code, 400);
  assert.strictEqual((await run(checkout, { body: { event_id: 3, items: { 'Early Bird': 1 }, attendee, pay_phone: '123' } })).code, 400);
  tables.tickets.push({ id: 'ST-FULL', event_id: 3, qty: 79 });
  const used = tables.tickets.filter((t) => t.event_id === 3).reduce((s, t) => s + t.qty, 0);
  assert.strictEqual((await order({ 'Early Bird': 10 })).code, 409);
  assert.ok(used > 79);
});

const donate = require('../api/donate');
const merch = require('../api/merch');

test('donation: paid after confirmation, receipt to donor and organisation', async () => {
  mailer.outbox.length = 0;
  const r = await run(donate, { body: { amount: 500, donor: { name: 'Joy Wanjiku', email: 'joy@example.com' }, pay_phone: '0712345678' } });
  assert.strictEqual(r.body.status, 'pending');
  assert.strictEqual(stk[stk.length - 1].Amount, 500);
  assert.strictEqual((await poll(r.body.order_id, r.body.token)).body.status, 'pending');
  await run(callback, { query: { k: 'topsecret' }, body: cbBody('ws_CO_' + stk.length, 0, 500, 'DON123') });
  const p = await poll(r.body.order_id, r.body.token);
  assert.strictEqual(p.body.status, 'paid');
  assert.strictEqual(p.body.kind, 'donation');
  assert.match(p.body.ref, /^SD-/);
  assert.strictEqual(p.body.receipt, 'DON123');
  assert.strictEqual(mailer.outbox.length, 2);
});

test('donation without an email only notifies the organisation; limits are enforced', async () => {
  mailer.outbox.length = 0;
  const r = await run(donate, { body: { amount: 100, donor: {}, pay_phone: '0712345678' } });
  await run(callback, { query: { k: 'topsecret' }, body: cbBody('ws_CO_' + stk.length, 0, 100, 'DON124') });
  assert.strictEqual((await poll(r.body.order_id, r.body.token)).body.status, 'paid');
  assert.strictEqual(mailer.outbox.length, 1);
  assert.strictEqual((await run(donate, { body: { amount: 10, pay_phone: '0712345678' } })).code, 400);
  assert.strictEqual((await run(donate, { body: { amount: 999999, pay_phone: '0712345678' } })).code, 400);
});

test('merch: price comes from the server and the order is confirmed by email', async () => {
  mailer.outbox.length = 0;
  const body = { items: [{ sku: 'tee', size: 'M', qty: 2, price: 1 }, { sku: 'cap', qty: 1 }], customer: { name: 'Brian Kamau', email: 'brian@example.com', phone: '0722111222', note: 'Westlands, Nairobi' }, pay_phone: '0722111222' };
  const r = await run(merch, { body });
  assert.strictEqual(r.body.status, 'pending');
  assert.strictEqual(stk[stk.length - 1].Amount, 5900); // 2 x 2,200 + 1,500, the client price of 1 is ignored
  await run(callback, { query: { k: 'topsecret' }, body: cbBody('ws_CO_' + stk.length, 0, 5900, 'MER123') });
  const p = await poll(r.body.order_id, r.body.token);
  assert.strictEqual(p.body.kind, 'merch');
  assert.match(p.body.ref, /^SM-/);
  assert.strictEqual(mailer.outbox.length, 2);
  assert.ok(mailer.outbox[0].html.includes('Westlands'));
});

test('merch: rejects bad carts', async () => {
  const customer = { name: 'Brian Kamau', email: 'brian@example.com', phone: '0722111222', note: 'Pickup' };
  assert.strictEqual((await run(merch, { body: { items: [{ sku: 'nope', qty: 1 }], customer, pay_phone: '0722111222' } })).code, 400);
  assert.strictEqual((await run(merch, { body: { items: [{ sku: 'tee', qty: 1 }], customer, pay_phone: '0722111222' } })).code, 400); // size missing
  assert.strictEqual((await run(merch, { body: { items: [{ sku: 'tote', qty: 1 }], customer: { ...customer, note: '' }, pay_phone: '0722111222' } })).code, 400);
  assert.strictEqual((await run(merch, { body: { items: [], customer, pay_phone: '0722111222' } })).code, 400);
});
