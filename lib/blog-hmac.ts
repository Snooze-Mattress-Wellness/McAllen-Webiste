/* The Snooze Blog Manager's signatures (content contract §7 and §8), checked on this site's side:
   - the refresh webhook: x-blog-signature = lowercase hex HMAC-SHA256 of the raw body with BLOG_WEBHOOK_SECRET, and
     x-blog-timestamp = body.timestamp, at most 5 minutes from now;
   - the real-design preview token: base64url(JSON {p, s, l, e}) + "." + base64url(HMAC-SHA256(first part, secret)).
   Compared in constant time. Pure (node:crypto only, no Next imports) so the node tests can run it. The secret is
   passed in by the route; nothing here reads the environment or logs. */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { BLOG_NAV_TAG } from './blog-rules.ts';

export const WEBHOOK_MAX_AGE_SECONDS = 5 * 60;

const sameText = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export type WebhookBody = { paths: string[]; tags?: unknown; scope?: string; store_key: string; post_id?: string; timestamp: number };
export type WebhookCheck = { ok: true; body: WebhookBody } | { ok: false; status: 400 | 401 | 403; reason: string };

export function verifyWebhook(raw: string, signature: string | null, timestamp: string | null, secret: string, storeKey: string, nowSeconds = Math.floor(Date.now() / 1000)): WebhookCheck {
  if (!secret) return { ok: false, status: 401, reason: 'not configured' };
  const expected = createHmac('sha256', secret).update(raw).digest('hex');
  if (!signature || !sameText(signature.trim().toLowerCase(), expected)) return { ok: false, status: 401, reason: 'bad signature' };
  let body: WebhookBody;
  try {
    body = JSON.parse(raw) as WebhookBody;
  } catch {
    return { ok: false, status: 400, reason: 'body is not JSON' };
  }
  const ts = Number(timestamp);
  if (!Number.isInteger(ts) || ts !== body.timestamp || Math.abs(nowSeconds - ts) > WEBHOOK_MAX_AGE_SECONDS) return { ok: false, status: 401, reason: 'stale' };
  if (!storeKey || body.store_key !== storeKey) return { ok: false, status: 403, reason: 'wrong store' };
  if (!Array.isArray(body.paths)) return { ok: false, status: 400, reason: 'bad paths' };
  return { ok: true, body };
}

/* What a webhook may refresh on this site (blog scope lock, December 24, 2026): the blog's own pages (/blog,
   /blog/<slug>, /es/blog, /es/blog/<slug>), /sitemap.xml, and the one cache tag "blog-nav" (lib/blog-rules.ts
   BLOG_NAV_TAG: every cached Blog Manager read, which the header's BLOG ▾ menu makes on every page). A call that names
   any other path (the home pages "/" and "/es" included) or any other tag is refused as a whole: nothing of it is
   revalidated (the route answers 400). `tags` is optional: a call without it (the contract's "scope":"layout" calls)
   refreshes "blog-nav", since its change may touch the menu. */
const BLOG_PATH = /^(?:\/es)?\/blog(?:\/[^/?#\s]+)?$|^\/sitemap\.xml$/;
export type WebhookScope = { ok: true; paths: string[]; tags: string[] } | { ok: false; reason: string };
export function webhookScope(body: Pick<WebhookBody, 'paths' | 'tags'>): WebhookScope {
  const paths: string[] = [];
  for (const p of body.paths as unknown[]) {
    if (typeof p !== 'string' || !BLOG_PATH.test(p)) return { ok: false, reason: 'path out of scope' };
    if (!paths.includes(p)) paths.push(p);
  }
  if (body.tags === undefined) return { ok: true, paths, tags: [BLOG_NAV_TAG] };
  if (!Array.isArray(body.tags)) return { ok: false, reason: 'bad tags' };
  const tags: string[] = [];
  for (const t of body.tags as unknown[]) {
    if (t !== BLOG_NAV_TAG) return { ok: false, reason: 'tag out of scope' };
    if (!tags.includes(t)) tags.push(t);
  }
  return { ok: true, paths, tags };
}

export type PreviewClaims = { p: string; s: string; l: 'en' | 'es'; e: number };
export type PreviewCheck = { ok: true; claims: PreviewClaims } | { ok: false; reason: string };

const b64url = (buf: Buffer) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

/** Signs a preview token the way the Blog Manager does (for the tests and the local mock; the site never issues one). */
export function signPreviewToken(claims: PreviewClaims, secret: string): string {
  const payload = b64url(Buffer.from(JSON.stringify(claims)));
  return `${payload}.${b64url(createHmac('sha256', secret).update(payload).digest())}`;
}

/** Checks a preview token against the request: signature, expiry, this store, and the post and language asked for. */
export function verifyPreviewToken(token: string, expect: { post: string; lang: string; store: string }, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): PreviewCheck {
  if (!secret) return { ok: false, reason: 'not configured' };
  const parts = token.split('.');
  if (parts.length !== 2 || !/^[A-Za-z0-9_-]+$/.test(parts[0]) || !/^[A-Za-z0-9_-]+$/.test(parts[1])) return { ok: false, reason: 'malformed' };
  const [payload, sig] = parts;
  if (!sameText(sig, b64url(createHmac('sha256', secret).update(payload).digest()))) return { ok: false, reason: 'bad signature' };
  let claims: PreviewClaims;
  try {
    claims = JSON.parse(Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')) as PreviewClaims;
  } catch {
    return { ok: false, reason: 'malformed' };
  }
  if (typeof claims.e !== 'number' || claims.e <= nowSeconds) return { ok: false, reason: 'expired' };
  if (claims.l !== 'en' && claims.l !== 'es') return { ok: false, reason: 'bad lang' };
  if (!expect.store || claims.s !== expect.store) return { ok: false, reason: 'wrong store' };
  if (claims.p !== expect.post || claims.l !== expect.lang) return { ok: false, reason: 'wrong post' };
  return { ok: true, claims };
}
