// /es/shop/collections/[handle] with filter or sort parameters: the package middleware rewrites those URLs here, with
// the canonical form of the parameters as [state] (an ISR page cannot read the query string). The address bar keeps
// the visitor's URL. Noindex, follow, canonical to the collection, like the collection page; not in the sitemap.
// Each distinct view is rendered on first request and cached (ISR, 10 min); none are prebuilt.
import type { Metadata } from 'next';
import { ShopCollectionPage, shopCollectionMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 600;

type Props = { params: Promise<{ handle: string; state: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, state } = await params;
  return { ...(await shopCollectionMetadata(shop, 'es', handle, state)), robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
  const { handle, state } = await params;
  return <ShopCollectionPage shop={shop} locale="es" handle={handle} state={state} renderSchema={(items) => <PageSchema items={items} locale="es" />} />;
}
