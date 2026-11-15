'use strict';
// Which extra fields each form is allowed to send (anything else is dropped).
const TYPES = {
  contact: ['type', 'msg'],
  member: ['role'],
  sponsor: ['org', 'tier', 'msg'],
  program: ['program'],
  newsletter: [],
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v, max) =>
  String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

function validate(b) {
  if (!b || typeof b !== 'object') return { ok: false, error: 'Invalid request.' };
  if (clean(b.website, 100)) return { ok: true, honeypot: true }; // hidden field: bots fill it in
  const type = clean(b.form_type, 20);
  if (!Object.prototype.hasOwnProperty.call(TYPES, type)) return { ok: false, error: 'Unknown form.' };
  const name = clean(b.name, 100);
  const email = clean(b.email, 200).toLowerCase();
  const phone = clean(b.phone, 30);
  if (!EMAIL.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (type !== 'newsletter' && name.length < 2) return { ok: false, error: 'Please enter your name.' };
  if (phone && phone.replace(/\D/g, '').length < 9) return { ok: false, error: 'Please enter a valid phone number.' };
  const src = b.details && typeof b.details === 'object' ? b.details : {};
  const details = {};
  for (const k of TYPES[type]) {
    const v = clean(src[k], 2000);
    if (v) details[k] = v;
  }
  return { ok: true, value: { form_type: type, name, email, phone, details } };
}
module.exports = { validate, TYPES };
