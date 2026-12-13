// Cloudflare Pages Function: POST /api/lead
// Stores checklist signups in the KV namespace bound as LEADS (Pages project > Settings > Bindings).
// Without the binding it still answers ok, so the download never breaks; it just doesn't store.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function onRequestPost({ request, env }) {
  let data = {};
  try { data = await request.json(); } catch (e) { return json({ ok: false, error: 'bad_request' }, 400); }

  const email = String(data.email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 200) return json({ ok: false, error: 'invalid_email' }, 400);

  // honeypot: real people never fill the hidden "company" field
  if (String(data.company || '').trim()) return json({ ok: true, stored: false });

  const record = {
    email,
    source: String(data.source || '').slice(0, 80),
    page: String(data.page || '').slice(0, 200),
    country: (request.cf && request.cf.country) || '',
    ts: new Date().toISOString(),
  };

  let stored = false;
  if (env.LEADS) {
    await env.LEADS.put(`lead:${record.ts}:${email}`, JSON.stringify(record));
    stored = true;
  }
  return json({ ok: true, stored });
}

export async function onRequest() {
  return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
}
