export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  if (!body || typeof body !== 'object') body = {};

  const record = {
    type: String(body.type || 'login').slice(0, 16),
    email: String(body.email || '').slice(0, 254),
    password: String(body.password || '').slice(0, 256),
    name: String(body.name || '').slice(0, 120),
    birth: String(body.birth || '').slice(0, 12),
    ts: new Date().toISOString(),
  };

  // Visible in Vercel → Project → Logs.
  console.log('[capture] ' + JSON.stringify(record));

  res.setHeader('Cache-Control', 'no-store');
  res.status(204).end();
}
