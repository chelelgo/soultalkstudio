'use strict';
// Saves a submission in Supabase through its REST API (no extra packages needed).
async function saveSubmission(s) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase is not configured');
  const headers = { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
  if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key; // legacy service_role keys are JWTs
  const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/submissions', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      form_type: s.form_type,
      name: s.name || null,
      email: s.email,
      phone: s.phone || null,
      details: s.details || {},
    }),
  });
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()).slice(0, 200));
}

// ---- generic helpers (used by tickets and payments) ----
function conf() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase is not configured');
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
  return { base: url.replace(/\/$/, '') + '/rest/v1/', headers };
}
async function rest(method, path, body, prefer) {
  const c = conf();
  const headers = { ...c.headers };
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(c.base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) {
    const e = new Error('Supabase ' + r.status + ': ' + (await r.text()).slice(0, 200));
    e.status = r.status;
    throw e;
  }
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
const insert = async (table, row) => (await rest('POST', table, row, 'return=representation'))[0];
const select = (table, query) => rest('GET', table + '?' + query);
const update = (table, filter, patch) => rest('PATCH', table + '?' + filter, patch, 'return=representation');

module.exports = { saveSubmission, insert, select, update };
