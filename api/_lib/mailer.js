'use strict';
const nodemailer = require('nodemailer');

const outbox = []; // only filled when MAIL_DRY_RUN is set (used by the tests)
let transport;
function getTransport() {
  if (transport) return transport;
  transport = process.env.MAIL_DRY_RUN
    ? nodemailer.createTransport({ jsonTransport: true })
    : nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.GMAIL_USER, pass: String(process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '') },
      });
  return transport;
}

// Uses Resend when RESEND_API_KEY is set (for when you have your own domain), otherwise Gmail.
async function sendMail({ to, subject, html, text, replyTo }) {
  if (process.env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'Soul Talk Studio <onboarding@resend.dev>',
        to: String(to).split(',').map((x) => x.trim()),
        subject, html, text, reply_to: replyTo,
      }),
    });
    if (!r.ok) throw new Error('Resend ' + r.status + ': ' + (await r.text()).slice(0, 200));
    return;
  }
  const user = process.env.GMAIL_USER;
  if (!process.env.MAIL_DRY_RUN && (!user || !process.env.GMAIL_APP_PASSWORD)) throw new Error('Email is not configured');
  const info = await getTransport().sendMail({
    from: '"Soul Talk Studio" <' + (user || 'noreply@example.com') + '>',
    to, subject, html, text, replyTo,
  });
  if (process.env.MAIL_DRY_RUN) outbox.push(JSON.parse(info.message));
}
// Used by /api/health to check the email login without sending anything.
async function verifyMail() {
  if (process.env.MAIL_DRY_RUN) return 'OK (dry run)';
  if (process.env.RESEND_API_KEY) return 'OK (Resend key is set, not tested)';
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) throw new Error('GMAIL_USER or GMAIL_APP_PASSWORD is missing');
  await getTransport().verify();
  return 'OK';
}
module.exports = { sendMail, verifyMail, outbox };
