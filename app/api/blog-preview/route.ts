/* The Snooze Blog Manager's real-design preview (content contract §8): GET /api/blog-preview?post=<id>&lang=<en|es>&token=<t>.
   No parameters: 400 (the Blog Manager reads "not 404" as "connected"). A token that isn't signed with
   BLOG_WEBHOOK_SECRET, has expired, is for another store or doesn't match post + lang: 401. A good one turns on Next's
   draft mode and sends the editor to the preview page in this site's design (/blog-preview or /es/blog-preview), which
   checks the token again and reads the draft with no cache. Every answer: no-store, noindex. Logs the status only. */
import { draftMode } from 'next/headers';
import { verifyPreviewToken } from '@/lib/blog-hmac';

export const dynamic = 'force-dynamic';
const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const post = q.get('post') || '';
  const lang = q.get('lang') || '';
  const token = q.get('token') || '';
  if (!post || !lang || !token) {
    console.log('blog-preview 400');
    return Response.json({ error: 'post, lang and token are required' }, { status: 400, headers: HEADERS });
  }
  const check = verifyPreviewToken(token, { post, lang, store: process.env.BLOG_STORE_KEY || '' }, process.env.BLOG_WEBHOOK_SECRET || '');
  if (!check.ok) {
    console.log('blog-preview 401');
    return Response.json({ error: 'This preview link is not valid or has expired.' }, { status: 401, headers: HEADERS });
  }
  (await draftMode()).enable();
  const to = `${lang === 'es' ? '/es' : ''}/blog-preview?${new URLSearchParams({ post, lang, token })}`;
  console.log('blog-preview 307');
  return new Response(null, { status: 307, headers: { ...HEADERS, Location: to } });
}
