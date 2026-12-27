'use strict';
// Admin API. Public: GET returns published articles. Everything else needs ADMIN_PASSWORD.
const crypto = require('crypto');
const db = require('./_lib/db');
const { limited, clientIp } = require('./_lib/ratelimit');
const hash = (v) => crypto.createHash('sha256').update(String(v)).digest();
const txt = (v, n) => String(v || '').trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const reply = (code, o) => res.status(code).json(o);
  try {
    if (req.method === 'GET') return reply(200, { posts: await db.select('posts', 'published=eq.true&order=created_at.desc') });
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
    const set = process.env.ADMIN_PASSWORD || '';
    if (set.length < 12) return reply(503, { error: 'Set ADMIN_PASSWORD (12+ characters) in Vercel, then redeploy.' });
    const key = 'adm:' + clientIp(req);
    if (!crypto.timingSafeEqual(hash(req.headers['x-admin-password']), hash(set))) {
      if (limited(key, 5, 15 * 60 * 1000)) return reply(429, { error: 'Too many attempts. Wait 15 minutes.' });
      return reply(401, { error: 'Wrong password.' });
    }
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const id = Number(b.id) || 0;
    if (b.action === 'save') {
      const p = b.post || {};
      const row = { title: txt(p.title, 200), category: txt(p.category, 50), body: txt(p.body, 30000), image: txt(p.image, 500), published: !!p.published };
      if (!row.title || !row.body) return reply(400, { error: 'A title and text are required.' });
      if (id) await db.update('posts', 'id=eq.' + id, row);
      else await db.insert('posts', row);
      return reply(200, { ok: true });
    }
    const list = (t, q) => db.select(t, (q ? q + '&' : '') + 'order=created_at.desc&limit=1000');
    const [posts, forms, tickets, orders] = await Promise.all([
      list('posts'), list('submissions'), list('tickets'),
      list('orders', 'select=created_at,kind,status,amount,items,attendee,pay_phone,mpesa_receipt'),
    ]);
    return reply(200, { posts, forms, tickets, orders });
  } catch (e) {
    console.error('Admin error:', e.message);
    return reply(500, { error: 'Something went wrong. Check the Vercel logs.' });
  }
};
