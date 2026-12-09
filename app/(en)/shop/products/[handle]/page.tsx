// /shop/products/[handle]: the product page (mockup page 2): noindex, follow; not in the sitemap; no Product
// structured data. Rendered on demand and cached 5 minutes (ISR); a handle outside the configured collections is a 404.
import type { Metadata } from 'next';
import { ShopProductPage, shopProductMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 300;

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { ...(await shopProductMetadata(shop, 'en', handle)), robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
  const { handle } = await params;
  return <ShopProductPage shop={shop} locale="en" handle={handle} renderSchema={(items) => <PageSchema items={items} locale="en" />} />;
}
