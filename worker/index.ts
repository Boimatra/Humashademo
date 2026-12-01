import { SCHEMA_STATEMENTS } from './schema';

/* Minimal local types so no extra packages are needed. */
type Env = {
  DB: any;
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  SESSION_SECRET?: string;
};

type Item = { id: string; title?: string; name?: string; description?: string; icon?: string; location?: string; imageUrl?: string; isVisible?: boolean };

const corsHeaders = {
  'Access-Control-Allow-Origin': 'same-origin',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'content-type': 'application/json; charset=utf-8', ...extra },
  });
}

const toHex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');

async function sha256(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

async function derivePassword(password: string, salt: string): Promise<string> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, material, 256);
  return toHex(bits);
}

function cookieValue(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie') ?? '';
  const match = header.split(';').map((p) => p.trim()).find((p) => p.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function sessionCookie(token: string, maxAge = 60 * 60 * 12): string {
  return `hgw_session=${encodeURIComponent(token)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Strict`;
}

/* ---------- Automatic database setup (no manual SQL needed) ---------- */
let schemaReady: Promise<void> | null = null;
function ensureSchema(env: Env): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await env.DB.batch(SCHEMA_STATEMENTS.map((sql) => env.DB.prepare(sql)));
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}

/* Uses the SESSION_SECRET variable if you set one; otherwise creates and stores one automatically. */
let cachedSecret: string | null = null;
async function getSecret(env: Env): Promise<string> {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  if (cachedSecret) return cachedSecret;
  const row = await env.DB.prepare("SELECT value FROM app_secrets WHERE name = 'session_secret'").first();
  if (row?.value) {
    cachedSecret = row.value as string;
    return cachedSecret;
  }
  const fresh = crypto.randomUUID() + crypto.randomUUID();
  await env.DB.prepare("INSERT OR IGNORE INTO app_secrets (name, value) VALUES ('session_secret', ?)").bind(fresh).run();
  const saved = await env.DB.prepare("SELECT value FROM app_secrets WHERE name = 'session_secret'").first();
  cachedSecret = saved.value as string;
  return cachedSecret;
}

async function requireAdmin(request: Request, env: Env): Promise<boolean> {
  const token = cookieValue(request, 'hgw_session');
  if (!token) return false;
  const tokenHash = await sha256(`${await getSecret(env)}:${token}`);
  const result = await env.DB.prepare("SELECT id FROM admin_sessions WHERE token_hash = ? AND expires_at > datetime('now')").bind(tokenHash).first();
  return Boolean(result);
}

/* ---------- Route handlers ---------- */
async function getContent(env: Env): Promise<Response> {
  try {
    const [settingsResult, itemsResult] = await Promise.all([
      env.DB.prepare('SELECT key, value FROM settings').all(),
      env.DB.prepare('SELECT id, kind, title, description, icon, location, image_url, is_visible, display_order FROM content_items WHERE is_visible = 1 ORDER BY kind, display_order ASC').all(),
    ]);
    const settings: Record<string, string> = Object.fromEntries(settingsResult.results.map((row: any) => [row.key, row.value]));
    const items: any[] = itemsResult.results;
    const byKind = (kind: string) => items.filter((i) => i.kind === kind).map((i) => ({ id: i.id, title: i.title, name: i.title, description: i.description, icon: i.icon, location: i.location, imageUrl: i.image_url, isVisible: Boolean(i.is_visible) }));
    return json({
      settings,
      hero: { heading: settings.hero_heading, description: settings.hero_description },
      about: { eyebrow: settings.about_eyebrow, heading: settings.about_heading, description: settings.about_description, scope: JSON.parse(settings.about_scope ?? '[]') },
      vision: settings.vision,
      mission: settings.mission,
      objectives: JSON.parse(settings.objectives ?? '[]'),
      principles: JSON.parse(settings.principles ?? '[]'),
      products: byKind('product'),
      projects: byKind('project'),
      clients: byKind('client'),
      gallery: byKind('gallery'),
    });
  } catch {
    return json({ error: 'Content is not available.' }, 503);
  }
}

async function saveContent(request: Request, env: Env): Promise<Response> {
  if (!(await requireAdmin(request, env))) return json({ error: 'Not authorized.' }, 401);
  try {
    const body = (await request.json()) as any;
    const values: Record<string, string> = {
      ...body.settings,
      hero_heading: body.hero.heading,
      hero_description: body.hero.description,
      about_eyebrow: body.about.eyebrow,
      about_heading: body.about.heading,
      about_description: body.about.description,
      about_scope: JSON.stringify(body.about.scope),
      vision: body.vision,
      mission: body.mission,
      objectives: JSON.stringify(body.objectives),
      principles: JSON.stringify(body.principles),
    };
    const statements: any[] = [];
    for (const [key, value] of Object.entries(values)) {
      statements.push(env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value));
    }
    const upsert = 'INSERT INTO content_items (id, kind, title, description, icon, location, image_url, is_visible, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, title = excluded.title, description = excluded.description, icon = excluded.icon, location = excluded.location, image_url = excluded.image_url, is_visible = excluded.is_visible, display_order = excluded.display_order, updated_at = CURRENT_TIMESTAMP';
    const collections: Array<[string, Item[]]> = [['product', body.products], ['project', body.projects], ['client', body.clients], ['gallery', body.gallery]];
    const keepIds: string[] = [];
    for (const [kind, collection] of collections) {
      collection.forEach((item, index) => {
        keepIds.push(item.id);
        statements.push(env.DB.prepare(upsert).bind(item.id, kind, item.name ?? item.title ?? '', item.description ?? '', item.icon ?? '', item.location ?? '', item.imageUrl ?? '', item.isVisible === false ? 0 : 1, index));
      });
    }
    // Items deleted in the admin panel are removed from the database too.
    if (keepIds.length) {
      statements.push(env.DB.prepare(`DELETE FROM content_items WHERE is_visible = 1 AND id NOT IN (${keepIds.map(() => '?').join(',')})`).bind(...keepIds));
    } else {
      statements.push(env.DB.prepare('DELETE FROM content_items WHERE is_visible = 1'));
    }
    await env.DB.batch(statements);
    return json({ ok: true });
  } catch {
    return json({ error: 'Changes could not be saved.' }, 500);
  }
}

async function login(request: Request, env: Env): Promise<Response> {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    if (!body.email || !body.password) return json({ error: 'Sign-in failed.' }, 400);
    const user = await env.DB.prepare('SELECT id, password_hash FROM admin_users WHERE email = ? COLLATE NOCASE').bind(body.email.trim()).first();
    if (!user) return json({ error: 'Sign-in failed.' }, 401);
    const [salt, expected] = String(user.password_hash).split(':');
    const actual = await derivePassword(body.password, salt);
    if (!expected || actual !== expected) return json({ error: 'Sign-in failed.' }, 401);
    const token = crypto.randomUUID();
    const tokenHash = await sha256(`${await getSecret(env)}:${token}`);
    await env.DB.prepare("INSERT INTO admin_sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, datetime('now', '+12 hours'))").bind(crypto.randomUUID(), user.id, tokenHash).run();
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(token) });
  } catch {
    return json({ error: 'Sign-in failed.' }, 500);
  }
}

async function logout(request: Request, env: Env): Promise<Response> {
  const token = cookieValue(request, 'hgw_session');
  if (token) await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await sha256(`${await getSecret(env)}:${token}`)).run();
  return json({ ok: true }, 200, { 'Set-Cookie': 'hgw_session=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict' });
}

async function setup(request: Request, env: Env): Promise<Response> {
  try {
    const count = await env.DB.prepare('SELECT COUNT(*) as count FROM admin_users').first();
    if (count?.count) return json({ error: 'Setup is already complete.' }, 409);
    const body = (await request.json()) as { email?: string; password?: string };
    if (!body.email || !body.password || body.password.length < 12) return json({ error: 'Use an email and a password with at least 12 characters.' }, 400);
    const salt = crypto.randomUUID();
    const passwordHash = `${salt}:${await derivePassword(body.password, salt)}`;
    await env.DB.prepare('INSERT INTO admin_users (id, email, password_hash) VALUES (?, ?, ?)').bind(crypto.randomUUID(), body.email.trim(), passwordHash).run();
    return json({ ok: true });
  } catch {
    return json({ error: 'Setup could not be completed.' }, 500);
  }
}

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']);
const MAX_UPLOAD = 1_000_000; // ~1 MB (images are shrunk automatically by the admin page before upload)

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary);
}

async function uploadMedia(request: Request, env: Env): Promise<Response> {
  if (!(await requireAdmin(request, env))) return json({ error: 'Not authorized.' }, 401);
  try {
    const form = await request.formData();
    const file = form.get('file') as any;
    if (!file || typeof file === 'string' || !allowedTypes.has(file.type)) {
      return json({ error: 'Use a JPG, PNG, WebP, or SVG image.' }, 400);
    }
    if (file.size > MAX_UPLOAD) return json({ error: 'Image is too large (max 1 MB).' }, 400);
    const id = crypto.randomUUID();
    const data = bytesToBase64(new Uint8Array(await file.arrayBuffer()));
    await env.DB.prepare('INSERT INTO media (id, content_type, data) VALUES (?, ?, ?)').bind(id, file.type, data).run();
    const key = `media/${id}`;
    return json({ url: `/${key}`, key });
  } catch {
    return json({ error: 'Upload could not be completed.' }, 500);
  }
}

async function serveMedia(pathname: string, env: Env): Promise<Response> {
  const id = decodeURIComponent(pathname.slice('/media/'.length));
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response('Not found', { status: 404 });
  const row = await env.DB.prepare('SELECT content_type, data FROM media WHERE id = ?').bind(id).first();
  if (!row) return new Response('Not found', { status: 404 });
  const binary = atob(row.data as string);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Response(bytes, {
    headers: {
      'content-type': row.content_type as string,
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}

/* ---------- Main entry ---------- */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    if (pathname === '/robots.txt') {
      return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${url.origin}/sitemap.xml`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
    if (pathname === '/sitemap.xml') {
      const paths = ['', '/#about', '/#products', '/#projects', '/#clients', '/#contact'];
      const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${url.origin}${p}</loc></url>`).join('')}</urlset>`;
      return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
    }

    if (method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    try {
      await ensureSchema(env);

      if (pathname.startsWith('/media/') && method === 'GET') return await serveMedia(pathname, env);
      if (pathname === '/api/content' && method === 'GET') return await getContent(env);
      if (pathname === '/api/admin/session' && method === 'GET') {
        const ok = await requireAdmin(request, env);
        return json({ authenticated: ok }, ok ? 200 : 401);
      }
      if (pathname === '/api/admin/login' && method === 'POST') return await login(request, env);
      if (pathname === '/api/admin/logout' && method === 'POST') return await logout(request, env);
      if (pathname === '/api/admin/setup' && method === 'POST') return await setup(request, env);
      if (pathname === '/api/admin/content' && method === 'PUT') return await saveContent(request, env);
      if (pathname === '/api/admin/media' && method === 'POST') return await uploadMedia(request, env);
    } catch {
      return json({ error: 'Service is not ready yet.' }, 503);
    }

    if (pathname.startsWith('/api/')) return json({ error: 'Not found.' }, 404);
    return env.ASSETS.fetch(request);
  },
};
