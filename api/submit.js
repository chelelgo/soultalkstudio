'use strict';
const { validate } = require('./_lib/validate');
const db = require('./_lib/db');
const mailer = require('./_lib/mailer');
const { confirmationEmail, orgEmail } = require('./_lib/templates');

// Very light rate limit per server instance (best effort).
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 8;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'Too many requests. Please try again in a few minutes.' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const v = validate(body);
  if (!v.ok) return res.status(400).json({ ok: false, error: v.error });
  if (v.honeypot) return res.status(200).json({ ok: true }); // pretend success to bots

  const s = v.value;
  let saved = false;
  let notified = false;
  try { await db.saveSubmission(s); saved = true; } catch (e) { console.error('Database error:', e.message); }
  try { await mailer.sendMail(orgEmail(s)); notified = true; } catch (e) { console.error('Organisation email error:', e.message); }
  if (!saved && !notified) return res.status(500).json({ ok: false, error: 'We could not process your request right now.' });

  try { await mailer.sendMail(confirmationEmail(s)); } catch (e) { console.error('Confirmation email error:', e.message); }
  return res.status(200).json({ ok: true });
};
