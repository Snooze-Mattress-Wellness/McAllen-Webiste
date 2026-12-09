// POST /api/shop/revalidate with header x-revalidate-secret: <REVALIDATE_SECRET> → refreshes the Shop tab's cached
// Storefront data (tag shop-catalog: every collection, the store record, the languages, the product queries) and the
// shop pages on the next request, without a redeploy. The catalog otherwise refreshes hourly and product pages every
// five minutes. Same secret and status codes as /api/revalidate (brand pages); the secret is never logged.
import { revalidatePath, revalidateTag } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';

export const dynamic = 'force-dynamic';

const PATHS = ['/shop', '/es/shop'];

export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET || '';
  const given = req.headers.get('x-revalidate-secret') || '';
  const ok = secret.length > 0 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ error: 'unauthorized' }, { status: 401 });
  if (process.env.SHOP_ENABLED !== 'true') return Response.json({ error: 'shop disabled' }, { status: 404 });
  revalidateTag('shop-catalog');
  for (const p of PATHS) revalidatePath(p);
  console.info('[shop] revalidated shop-catalog');
  return Response.json({ revalidated: true, tag: 'shop-catalog', paths: PATHS, at: new Date().toISOString() });
}
