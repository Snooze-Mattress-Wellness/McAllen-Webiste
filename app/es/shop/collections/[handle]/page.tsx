// /es/shop/collections/[handle]: see app/(en)/shop/collections/[handle]/page.tsx (noindex, follow; ISR 10 min).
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
  return { ...(await shopCollectionMetadata(shop, 'es', handle)), robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
  const { handle } = await params;
  return <ShopCollectionPage shop={shop} locale="es" handle={handle} renderSchema={(items) => <PageSchema items={items} locale="es" />} />;
}
