'use strict';
process.env.MAIL_DRY_RUN = '1';
process.env.SUPABASE_URL = 'https://example.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test';
process.env.ORG_NOTIFY_EMAIL = 'edwinkipsang6@gmail.com';
process.env.GMAIL_USER = 'edwinkipsang6@gmail.com';

const test = require('node:test');
const assert = require('node:assert');
const handler = require('../api/submit');
const db = require('../api/_lib/db');
const mailer = require('../api/_lib/mailer');

let ip = 0;
function call(body, method = 'POST') {
  return new Promise((resolve) => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(o) { resolve({ code: this.code, body: o }); } };
    handler({ method, body, headers: { 'x-forwarded-for': '10.0.0.' + ++ip } }, res);
  });
}
const member = { form_type: 'member', name: 'Amina Otieno', email: 'Amina@Example.com', phone: '+254712345678', details: { role: 'Volunteer', hack: 'x' } };

test('saves a member, emails the organisation and the person', async () => {
  mailer.outbox.length = 0;
  let sent;
  const realFetch = global.fetch;
  global.fetch = async (url, opts) => { sent = { url, opts }; return { ok: true, text: async () => '' }; };
  const r = await call(member);
  global.fetch = realFetch;
  assert.strictEqual(r.code, 200);
  assert.ok(sent.url.endsWith('/rest/v1/submissions'));
  assert.strictEqual(sent.opts.headers.apikey, 'sb_secret_test');
  const row = JSON.parse(sent.opts.body);
  assert.strictEqual(row.email, 'amina@example.com');
  assert.deepStrictEqual(row.details, { role: 'Volunteer' }); // unknown field dropped
  assert.strictEqual(mailer.outbox.length, 2);
  assert.match(mailer.outbox[0].to[0].address, /edwinkipsang6@gmail.com/);
  assert.match(mailer.outbox[0].subject, /New member sign-up: Amina Otieno/);
  assert.strictEqual(mailer.outbox[0].replyTo[0].address, 'amina@example.com');
  assert.strictEqual(mailer.outbox[1].to[0].address, 'amina@example.com');
  assert.match(mailer.outbox[1].subject, /Welcome to Soul Talk/);
});

test('escapes HTML in emails', async () => {
  mailer.outbox.length = 0;
  const realFetch = global.fetch;
  global.fetch = async () => ({ ok: true, text: async () => '' });
  await call({ form_type: 'contact', name: '<script>alert(1)</script>', email: 'a@b.co', phone: '', details: { msg: '<b>hi</b>' } });
  global.fetch = realFetch;
  assert.ok(!mailer.outbox[0].html.includes('<script>'));
  assert.ok(mailer.outbox[0].html.includes('&lt;script&gt;'));
});

test('rejects bad input', async () => {
  assert.strictEqual((await call({ ...member, email: 'nope' })).code, 400);
  assert.strictEqual((await call({ ...member, form_type: 'hack' })).code, 400);
  assert.strictEqual((await call({ ...member, name: '' })).code, 400);
  assert.strictEqual((await call(member, 'GET')).code, 405);
});

test('honeypot is ignored silently', async () => {
  mailer.outbox.length = 0;
  const r = await call({ ...member, website: 'http://spam' });
  assert.strictEqual(r.code, 200);
  assert.strictEqual(mailer.outbox.length, 0);
});

test('still succeeds if only the database fails; fails if everything fails', async () => {
  const realSave = db.saveSubmission, realSend = mailer.sendMail;
  db.saveSubmission = async () => { throw new Error('db down'); };
  assert.strictEqual((await call(member)).code, 200);
  mailer.sendMail = async () => { throw new Error('mail down'); };
  assert.strictEqual((await call(member)).code, 500);
  db.saveSubmission = realSave; mailer.sendMail = realSend;
});
