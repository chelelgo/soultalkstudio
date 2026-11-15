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
module.exports = { saveSubmission };
