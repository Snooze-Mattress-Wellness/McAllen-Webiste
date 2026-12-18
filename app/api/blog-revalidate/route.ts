/* The Snooze Blog Manager's refresh webhook (content contract §7): POST /api/blog-revalidate.
   1. x-blog-signature must be the hex HMAC-SHA256 of the RAW body with BLOG_WEBHOOK_SECRET (constant-time compare),
      x-blog-timestamp must equal body.timestamp and be at most 5 minutes old: otherwise 401. Another store's key: 403.
   2. revalidateTag("blog") refreshes every Blog Manager read; revalidateTag("blog-list") refreshes the lists the shared
      layout reads (BLOG ▾ menu, desktop + drawer, EN + ES), the index, the related posts and the sitemap. Every page's
      header reads those tagged lists (the root layouts, lib/blog-cms.ts getBlogState), so the tag alone refreshes the
      header on every page: it is the lighter of the two ways the contract lists (revalidatePath("/", "layout") would
      also throw away every page's other cached data). Every call is handled as scope "layout" (contract §9).
   3. revalidatePath for each listed path that is a blog page, the sitemap or a home page ("/" and "/es" come with a
      blog on/off change); any other path is skipped (listed back as "skipped"), never revalidated.
   Logs the result code and counts only (no body, no paths, no secret). */
import { revalidatePath, revalidateTag } from 'next/cache';
import { splitPaths, verifyWebhook } from '@/lib/blog-hmac';

export const dynamic = 'force-dynamic';
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function POST(req: Request) {
  const raw = await req.text();
  const check = verifyWebhook(raw, req.headers.get('x-blog-signature'), req.headers.get('x-blog-timestamp'), process.env.BLOG_WEBHOOK_SECRET || '', process.env.BLOG_STORE_KEY || '');
  if (!check.ok) {
    console.log(`blog-revalidate ${check.status}`);
    return Response.json({ error: check.reason }, { status: check.status, headers: NO_STORE });
  }
  const { allowed, skipped } = splitPaths(check.body.paths);
  revalidateTag('blog');
  revalidateTag('blog-list');
  for (const p of allowed) revalidatePath(p);
  console.log(`blog-revalidate 200 paths=${allowed.length} skipped=${skipped.length}`);
  return Response.json({ revalidated: allowed, ...(skipped.length ? { skipped } : {}) }, { headers: NO_STORE });
}
