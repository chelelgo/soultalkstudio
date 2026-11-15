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
        auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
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
module.exports = { sendMail, outbox };
