// /es/shop/products/[handle]: see app/(en)/shop/products/[handle]/page.tsx (noindex, follow; ISR 5 min).
import type { Metadata } from 'next';
import { ShopProductPage, shopProductMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 300;

/* the empty list turns the route from fully dynamic into on-demand ISR: see app/(en)/shop/products/[handle]/page.tsx */
export function generateStaticParams(): { handle: string }[] {
  return [];
}

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { ...(await shopProductMetadata(shop, 'es', handle)), robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
  const { handle } = await params;
  return <ShopProductPage shop={shop} locale="es" handle={handle} renderSchema={(items) => <PageSchema items={items} locale="es" />} />;
}
