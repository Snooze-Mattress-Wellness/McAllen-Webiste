/* The Snooze Blog Manager's signatures (content contract §7 and §8), checked on this site's side:
   - the refresh webhook: x-blog-signature = lowercase hex HMAC-SHA256 of the raw body with BLOG_WEBHOOK_SECRET, and
     x-blog-timestamp = body.timestamp, at most 5 minutes from now;
   - the real-design preview token: base64url(JSON {p, s, l, e}) + "." + base64url(HMAC-SHA256(first part, secret)).
   Compared in constant time. Pure (node:crypto only, no Next imports) so the node tests can run it. The secret is
   passed in by the route; nothing here reads the environment or logs. */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const WEBHOOK_MAX_AGE_SECONDS = 5 * 60;

const sameText = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export type WebhookBody = { paths: string[]; scope?: string; store_key: string; post_id?: string; timestamp: number };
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

/* The paths this site refreshes from a webhook: the blog's own pages and the sitemap, plus the two home pages (the
   contract sends "/" and "/es" with a blog on/off change). Anything else is skipped and reported back, never
   revalidated. */
const ALLOWED_PATH = /^(?:\/es)?\/blog(?:\/[^/?#\s]+)?$|^\/sitemap\.xml$|^\/(?:es)?$/;
export function splitPaths(paths: unknown[]): { allowed: string[]; skipped: string[] } {
  const allowed: string[] = [];
  const skipped: string[] = [];
  for (const p of paths) {
    if (typeof p === 'string' && ALLOWED_PATH.test(p)) { if (!allowed.includes(p)) allowed.push(p); } else skipped.push(String(p).slice(0, 200));
  }
  return { allowed, skipped };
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
