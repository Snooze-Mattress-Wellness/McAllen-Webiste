// /es/shop with filter or sort parameters (?filter.…=…&sort=…): the package middleware rewrites those URLs here, with
// the canonical form of the parameters as [state], because an ISR page cannot read the query string. The address bar
// keeps the visitor's URL. Never indexable: canonical /es/shop, noindex, follow, no hreflang; not in the sitemap. Each
// distinct view is rendered on first request and cached (ISR, 10 min); none are prebuilt.
import type { Metadata } from 'next';
import { ShopOverviewPage, shopOverviewMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 600;

type Props = { params: Promise<{ state: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state } = await params;
  return { ...(await shopOverviewMetadata(shop, 'es', state)), robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
  const { state } = await params;
  return <ShopOverviewPage shop={shop} locale="es" state={state} renderSchema={(items) => <PageSchema items={items} locale="es" />} />;
}
