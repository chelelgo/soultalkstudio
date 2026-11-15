'use strict';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oneLine = (s) => String(s).replace(/[\r\n]+/g, ' ').slice(0, 120);

const LABEL = { contact: 'contact message', member: 'member sign-up', sponsor: 'sponsorship request', program: 'programme interest', newsletter: 'newsletter sign-up' };
const FIELD = { name: 'Name', email: 'Email', phone: 'Phone', type: 'Inquiry type', msg: 'Message', role: 'Interested in', org: 'Organisation', tier: 'Sponsorship tier', program: 'Programme' };
const COPY = {
  contact: { subject: 'We received your message', text: 'Your message has reached the Soul Talk team. We reply within 2 working days.' },
  member: { subject: 'Welcome to Soul Talk 💖', text: 'Thank you for applying to become a Soul Talk member. We will be in touch soon with your member details and next steps.' },
  sponsor: { subject: 'Thanks for your interest in partnering with Soul Talk', text: 'Thank you for your interest in sponsoring Soul Talk. We will send you our sponsorship deck shortly.' },
  program: { subject: 'You are on the list', text: 'Thank you for registering your interest. We will reach out with the next steps for the programme.' },
  newsletter: { subject: 'You are in the Soul Talk loop', text: 'You are on the list. You will hear first about ticket drops, new editions and community updates.' },
};

function rows(s) {
  const all = { name: s.name, email: s.email, phone: s.phone, ...s.details };
  return Object.keys(all).filter((k) => all[k]).map((k) => [FIELD[k] || k, all[k]]);
}
function table(s) {
  return '<table style="width:100%;border-collapse:collapse;font-size:14px">' + rows(s).map(([k, v]) =>
    '<tr><td style="padding:8px 10px;border-bottom:1px solid #eee;color:#666;width:34%;vertical-align:top">' + esc(k) +
    '</td><td style="padding:8px 10px;border-bottom:1px solid #eee;white-space:pre-wrap">' + esc(v) + '</td></tr>').join('') + '</table>';
}
function layout(heading, inner) {
  return '<!doctype html><html><body style="margin:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#0a0a0a">' +
    '<div style="max-width:560px;margin:0 auto;padding:24px 12px">' +
    '<div style="background:#0a0a0a;border-radius:20px 20px 0 0;padding:22px 26px"><span style="color:#fff;font-size:20px;font-weight:800">SOUL</span> <span style="color:#ec4899;font-size:20px;font-weight:800">TALK</span> <span style="color:#fff;font-size:11px;letter-spacing:4px">STUDIO</span></div>' +
    '<div style="background:#fff;border-radius:0 0 20px 20px;padding:28px 26px">' +
    '<h1 style="margin:0 0 14px;font-size:22px">' + heading + '</h1>' + inner +
    '<hr style="border:none;border-top:1px solid #eee;margin:24px 0 14px">' +
    '<p style="font-size:12px;color:#666;line-height:1.6;margin:0">Creating safe spaces for meaningful conversations · Nairobi, Kenya<br>WhatsApp +254 748 432360 · @studiosoultalk on Instagram</p>' +
    '<p style="font-size:12px;color:#666;line-height:1.6;margin:10px 0 0">If you are struggling right now, you do not have to face it alone: Befrienders Kenya +254 722 178 177 · Kenya Red Cross 1199.</p>' +
    '</div></div></body></html>';
}

function confirmationEmail(s) {
  const c = COPY[s.form_type];
  const first = esc((s.name || '').split(' ')[0]);
  const html = layout('Hi' + (first ? ' ' + first : '') + ',', '<p style="font-size:15px;line-height:1.6">' + c.text + '</p>' +
    '<p style="font-size:13px;color:#666;margin:18px 0 8px">What you sent us:</p>' + table(s));
  const text = 'Hi' + (s.name ? ' ' + s.name.split(' ')[0] : '') + ',\n\n' + c.text + '\n\nSoul Talk Studio · WhatsApp +254 748 432360';
  return { to: s.email, subject: c.subject, html, text };
}
function orgEmail(s) {
  const label = LABEL[s.form_type];
  const html = layout('New ' + label, '<p style="font-size:14px;color:#444;margin:0 0 14px">Reply to this email to answer them directly.</p>' + table(s));
  const text = 'New ' + label + '\n\n' + rows(s).map(([k, v]) => k + ': ' + v).join('\n');
  return {
    to: process.env.ORG_NOTIFY_EMAIL || process.env.GMAIL_USER,
    subject: '[Soul Talk] New ' + label + ': ' + oneLine(s.name || s.email),
    html, text, replyTo: s.email,
  };
}
module.exports = { confirmationEmail, orgEmail, esc };
