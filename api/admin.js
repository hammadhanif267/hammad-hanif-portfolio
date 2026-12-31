const crypto = require('crypto');

const COOKIE = 'portfolio_admin_session';
const SESSION_AGE = 12 * 60 * 60;

function safeEqual(a, b) {
  const aa = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function sign(value, secret) {
  return crypto.createHmac('sha256', secret).update(value).digest('hex');
}
function makeSession(secret) {
  const value = `${Date.now() + SESSION_AGE * 1000}`;
  return `${value}.${sign(value, secret)}`;
}
function validSession(req, secret) {
  const raw = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`));
  if (!raw) return false;
  const token = decodeURIComponent(raw.slice(COOKIE.length + 1));
  const [expires, signature] = token.split('.');
  if (!expires || !signature || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires, secret));
}
function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`);
}
function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

module.exports = async function handler(req, res) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return json(res, 500, { error: 'Admin authentication is not configured in Vercel.' });
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });

  let body;
  try { body = await readBody(req); } catch (_) { return json(res, 400, { error: 'Invalid request.' }); }

  if (body.action === 'login') {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return json(res, 500, { error: 'Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel.' });
    if (!safeEqual(String(body.email || '').trim().toLowerCase(), process.env.ADMIN_EMAIL.trim().toLowerCase()) || !safeEqual(body.password || '', process.env.ADMIN_PASSWORD)) {
      return json(res, 401, { error: 'Email or password is incorrect.' });
    }
    setCookie(res, makeSession(secret), SESSION_AGE);
    return json(res, 200, { ok: true });
  }

  if (body.action === 'status') return json(res, 200, { authenticated: validSession(req, secret) });

  if (body.action === 'logout') {
    setCookie(res, '', 0);
    return json(res, 200, { ok: true });
  }

  if (body.action !== 'publish') return json(res, 400, { error: 'Unknown action.' });
  if (!validSession(req, secret)) return json(res, 401, { error: 'Your session expired. Please sign in again.' });

  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env;
  const branch = process.env.GITHUB_BRANCH || 'main';
  const filePath = process.env.GITHUB_CONTENT_PATH || 'portfolio-data.json';
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) return json(res, 500, { error: 'GitHub publishing is not configured. Add the required Vercel environment variables.' });
  if (!body.data || !Array.isArray(body.data.projects) || typeof body.data.profile !== 'object') return json(res, 400, { error: 'Portfolio data is invalid.' });

  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(GITHUB_REPO)}/contents/${filePath.split('/').map(encodeURIComponent).join('/')}`;
  const headers = { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Portfolio-Admin' };
  try {
    const current = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
    let sha;
    if (current.ok) sha = (await current.json()).sha;
    else if (current.status !== 404) {
      const detail = await current.text();
      return json(res, 502, { error: `GitHub read failed (${current.status}). ${detail.slice(0, 300)}` });
    }
    const content = Buffer.from(JSON.stringify(body.data, null, 2), 'utf8').toString('base64');
    const update = await fetch(apiUrl, {
      method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Update portfolio content from admin panel', content, branch, ...(sha ? { sha } : {}) })
    });
    if (!update.ok) {
      const detail = await update.text();
      return json(res, 502, { error: `GitHub publish failed (${update.status}). ${detail.slice(0, 400)}` });
    }
    return json(res, 200, { ok: true, message: 'Published to GitHub. Vercel will deploy the update automatically.' });
  } catch (error) {
    return json(res, 502, { error: `Could not reach GitHub: ${error.message}` });
  }
};
