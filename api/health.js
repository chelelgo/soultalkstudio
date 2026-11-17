'use strict';
// Open https://YOUR-SITE/api/health in a browser to see whether the backend settings work.
// It shows which settings exist (never their values) and tests the database, email and M-Pesa logins.
const mailer = require('./_lib/mailer');
const daraja = require('./_lib/daraja');

const TABLES = ['submissions', 'orders', 'tickets'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const has = (k) => !!process.env[k];
  const out = {
    settings_found: {
      SUPABASE_URL: has('SUPABASE_URL'),
      SUPABASE_SERVICE_ROLE_KEY: has('SUPABASE_SERVICE_ROLE_KEY'),
      ORG_NOTIFY_EMAIL: has('ORG_NOTIFY_EMAIL'),
      GMAIL_USER: has('GMAIL_USER'),
      GMAIL_APP_PASSWORD: has('GMAIL_APP_PASSWORD'),
    },
    supabase_project: '',
    database: '',
    tables: {},
    email: '',
    payments: '',
  };
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing');
    const m = url.trim().match(/^https:\/\/([a-z0-9-]+)\.supabase\.co\/?$/i);
    if (!m) throw new Error('SUPABASE_URL should look like https://abcd1234.supabase.co (no extra path, no dashboard link)');
    out.supabase_project = m[1]; // compare this with the code in your Supabase dashboard address
    const headers = { apikey: key };
    if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
    const missing = [];
    for (const t of TABLES) {
      const r = await fetch(url.trim().replace(/\/$/, '') + '/rest/v1/' + t + '?select=id&limit=1', { headers });
      if (r.ok) out.tables[t] = 'OK';
      else if (r.status === 401 || r.status === 403) throw new Error('FAILED (' + r.status + '): the key is wrong. Use the secret / service_role key, not the anon or publishable key.');
      else if (r.status === 404) { out.tables[t] = 'MISSING (not found in this Supabase project)'; missing.push(t); }
      else out.tables[t] = 'FAILED (' + r.status + ')';
    }
    out.database = missing.length ? 'FAILED: missing tables: ' + missing.join(', ') + '. Run supabase/schema.sql and supabase/payments.sql in the Supabase SQL Editor of project "' + out.supabase_project + '".'
      : Object.values(out.tables).every((v) => v === 'OK') ? 'OK' : 'FAILED: see tables below';
  } catch (e) {
    out.database = e.message.startsWith('FAILED') ? e.message : 'FAILED: ' + e.message;
  }
  try {
    out.email = await mailer.verifyMail();
  } catch (e) {
    out.email = 'FAILED: ' + e.message;
  }
  try {
    if (!process.env.MPESA_CONSUMER_KEY) out.payments = 'Not set up yet (MPESA_ settings missing)';
    else {
      const need = ['MPESA_CONSUMER_SECRET', 'MPESA_SHORTCODE', 'MPESA_PASSKEY', 'MPESA_CALLBACK_SECRET', 'SITE_URL'].filter((k) => !process.env[k]);
      if (need.length) out.payments = 'FAILED: missing ' + need.join(', ');
      else { await daraja.token(); out.payments = 'OK (' + daraja.mode() + ' keys accepted by Safaricom)'; }
    }
  } catch (e) {
    out.payments = 'FAILED: ' + e.message;
  }
  out.ready = out.database === 'OK' && out.email.startsWith('OK');
  res.status(200).json(out);
};
