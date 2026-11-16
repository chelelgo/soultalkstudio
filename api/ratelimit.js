'use strict';
const hits = new Map();
// Best-effort limiter per server instance. Returns true when the caller should be blocked.
function limited(key, max, windowMs) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}
const clientIp = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
module.exports = { limited, clientIp };
