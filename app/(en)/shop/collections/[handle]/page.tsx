// /shop/collections/[handle]: a collection listing with the comfort filters (noindex, follow; not in the sitemap).
// The configured collections are prebuilt; anything else is a 404. ISR, 10 minutes.
import type { Metadata } from 'next';
import { ShopCollectionPage, shopCollectionMetadata, shopCollectionParams } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 600;

type Props = { params: Promise<{ handle: string }> };

export function generateStaticParams() {
  return shopCollectionParams(shop);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { ...(await shopCollectionMetadata(shop, 'en', handle)), robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
  const { handle } = await params;
  return <ShopCollectionPage shop={shop} locale="en" handle={handle} renderSchema={(items) => <PageSchema items={items} locale="en" />} />;
}
