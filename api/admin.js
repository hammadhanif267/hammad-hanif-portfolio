const crypto = require('crypto');

const COOKIE = 'portfolio_admin_session';
const SESSION_AGE = 12 * 60 * 60;
const MAX_ASSET_BYTES = 2.8 * 1024 * 1024;

function safeEqual(a, b) {
  const aa = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function sign(value, secret) { return crypto.createHmac('sha256', secret).update(value).digest('hex'); }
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
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 4.2 * 1024 * 1024) throw new Error('Request is too large. Please use an image or PDF smaller than 2.8 MB.');
  }
  return raw ? JSON.parse(raw) : {};
}
function githubConfig() {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env;
  return { token: GITHUB_TOKEN, owner: GITHUB_OWNER, repo: GITHUB_REPO, branch: process.env.GITHUB_BRANCH || 'main' };
}
function githubHeaders(token) {
  return { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Portfolio-Admin' };
}
async function putGithubFile({ token, owner, repo, branch, path, content, message, isBase64 = false }) {
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  const headers = githubHeaders(token);
  const current = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
  let sha;
  if (current.ok) sha = (await current.json()).sha;
  else if (current.status !== 404) throw new Error(`GitHub read failed (${current.status}). ${(await current.text()).slice(0, 250)}`);
  const encoded = isBase64 ? content : Buffer.from(content, 'utf8').toString('base64');
  const update = await fetch(apiUrl, {
    method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, content: encoded, branch, ...(sha ? { sha } : {}) })
  });
  if (!update.ok) throw new Error(`GitHub write failed (${update.status}). ${(await update.text()).slice(0, 300)}`);
  return update.json();
}

module.exports = async function handler(req, res) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) return json(res, 500, { error: 'Admin authentication is not configured correctly. Set ADMIN_SESSION_SECRET (at least 32 characters) in Vercel.' });
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });

  let body;
  try { body = await readBody(req); }
  catch (error) { return json(res, 400, { error: error.message || 'Invalid request.' }); }

  if (body.action === 'login') {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return json(res, 500, { error: 'Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel.' });
    if (!safeEqual(String(body.email || '').trim().toLowerCase(), process.env.ADMIN_EMAIL.trim().toLowerCase()) || !safeEqual(body.password || '', process.env.ADMIN_PASSWORD)) {
      return json(res, 401, { error: 'Email or password is incorrect.' });
    }
    setCookie(res, makeSession(secret), SESSION_AGE);
    return json(res, 200, { ok: true });
  }
  if (body.action === 'status') return json(res, 200, { authenticated: validSession(req, secret) });
  if (body.action === 'logout') { setCookie(res, '', 0); return json(res, 200, { ok: true }); }

  if (!validSession(req, secret)) return json(res, 401, { error: 'Your session expired. Please sign in again.' });
  const gh = githubConfig();
  if (!gh.token || !gh.owner || !gh.repo) return json(res, 500, { error: 'GitHub publishing is not configured. Check GITHUB_TOKEN, GITHUB_OWNER and GITHUB_REPO in Vercel.' });

  if (body.action === 'uploadAsset') {
    const { fileName, mimeType, base64, assetType } = body;
    if (typeof base64 !== 'string' || !base64 || base64.length > Math.ceil(MAX_ASSET_BYTES * 1.4)) return json(res, 400, { error: 'File is empty or too large. Maximum file size is 2.8 MB.' });
    const allowedImages = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };
    let path;
    if (assetType === 'resume') {
      if (mimeType !== 'application/pdf') return json(res, 400, { error: 'Resume upload must be a PDF file.' });
      path = 'Hammad_Hanif_Resume.pdf';
    } else {
      const ext = allowedImages[mimeType];
      if (!ext) return json(res, 400, { error: 'Unsupported image. Use JPG, PNG, WEBP, GIF or AVIF.' });
      const clean = String(fileName || 'project-image').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'project-image';
      path = `images/${clean}-${Date.now()}.${ext}`;
    }
    const bytes = Buffer.from(base64, 'base64');
    if (!bytes.length || bytes.length > MAX_ASSET_BYTES) return json(res, 400, { error: 'File must be 2.8 MB or smaller.' });
    if (assetType === 'resume' && bytes.subarray(0, 5).toString() !== '%PDF-') return json(res, 400, { error: 'The selected file does not appear to be a valid PDF.' });
    try {
      await putGithubFile({ ...gh, path, content: bytes.toString('base64'), isBase64: true, message: `Upload portfolio ${assetType === 'resume' ? 'resume' : 'project image'}` });
      return json(res, 200, { ok: true, path, url: `/${path}`, message: 'File uploaded to GitHub. It will be available after Vercel finishes deploying.' });
    } catch (error) { return json(res, 502, { error: error.message }); }
  }

  if (body.action !== 'publish') return json(res, 400, { error: 'Unknown action.' });
  if (!body.data || !Array.isArray(body.data.projects) || typeof body.data.profile !== 'object') return json(res, 400, { error: 'Portfolio data is invalid.' });
  const path = process.env.GITHUB_CONTENT_PATH || 'portfolio-data.json';
  try {
    await putGithubFile({ ...gh, path, content: JSON.stringify(body.data, null, 2), message: 'Update portfolio content from admin panel' });
    return json(res, 200, { ok: true, message: 'Published to GitHub. Vercel will deploy the update automatically.' });
  } catch (error) { return json(res, 502, { error: error.message }); }
};
