// /shop/products/[handle]: the product page (mockup page 2): noindex, follow; not in the sitemap; no Product
// structured data. Rendered on demand and cached 5 minutes (ISR); a handle outside the configured collections is a 404.
import type { Metadata } from 'next';
import { ShopProductPage, shopProductMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 300;

/* No handle is prerendered (the catalog changes; a build would take minutes), but the empty list matters: without
   generateStaticParams Next treats the route as fully dynamic (every view rendered, Cache-Control private, no-store,
   TTFB 1–2 s on the preview); with it, each handle is rendered on its first view and then served from the cache for
   `revalidate` seconds, like /shop. */
export function generateStaticParams(): { handle: string }[] {
  return [];
}

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { ...(await shopProductMetadata(shop, 'en', handle)), robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
  const { handle } = await params;
  return <ShopProductPage shop={shop} locale="en" handle={handle} renderSchema={(items) => <PageSchema items={items} locale="en" />} />;
}
