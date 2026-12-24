/* The Snooze Blog Manager's refresh webhook (content contract §7): POST /api/blog-revalidate, locked to the blog
   (December 24, 2026).
   1. x-blog-signature must be the hex HMAC-SHA256 of the RAW body with BLOG_WEBHOOK_SECRET (constant-time compare),
      x-blog-timestamp must equal body.timestamp and be at most 5 minutes old: otherwise 401. Another store's key: 403.
   2. Scope (lib/blog-hmac.ts webhookScope): every listed path must be a blog page (/blog, /blog/<slug>, /es/blog,
      /es/blog/<slug>) or /sitemap.xml, and every listed tag must be "blog-nav". Anything else, the home pages "/" and
      "/es" included, refuses the whole call with 400, and nothing is revalidated.
   3. revalidateTag("blog-nav") when the call lists that tag, or lists no tags (the contract's "scope":"layout" calls,
      whose change may touch the BLOG ▾ menu). "blog-nav" is on every cached Blog Manager read (lib/blog-cms.ts), which
      the header's menu makes on every page, so the menu is current on every page after this; nothing else on a page
      reads that data, so nothing else on a page changes. The whole layout is never revalidated (no revalidatePath of
      the root as a layout), and no other tag is.
   4. revalidatePath for each listed path.
   Logs the result code and counts only (no body, no paths, no secret). */
import { revalidatePath, revalidateTag } from 'next/cache';
import { verifyWebhook, webhookScope } from '@/lib/blog-hmac';
import { BLOG_NAV_TAG } from '@/lib/blog-rules';

export const dynamic = 'force-dynamic';
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function POST(req: Request) {
  const raw = await req.text();
  const check = verifyWebhook(raw, req.headers.get('x-blog-signature'), req.headers.get('x-blog-timestamp'), process.env.BLOG_WEBHOOK_SECRET || '', process.env.BLOG_STORE_KEY || '');
  if (!check.ok) {
    console.log(`blog-revalidate ${check.status}`);
    return Response.json({ error: check.reason }, { status: check.status, headers: NO_STORE });
  }
  const scope = webhookScope(check.body);
  if (!scope.ok) {
    console.log('blog-revalidate 400');
    return Response.json({ error: scope.reason }, { status: 400, headers: NO_STORE });
  }
  if (scope.tags.includes(BLOG_NAV_TAG)) revalidateTag(BLOG_NAV_TAG);
  for (const p of scope.paths) revalidatePath(p);
  console.log(`blog-revalidate 200 paths=${scope.paths.length} tags=${scope.tags.length}`);
  return Response.json({ revalidated: scope.paths, tags: scope.tags }, { headers: NO_STORE });
}
