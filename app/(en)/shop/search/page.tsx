// /shop/search?q=[&sort=price-asc|price-desc]: search within the shop's collections only (noindex, follow; not in the
// sitemap). Rendered per request from the cached catalog: no Storefront call per search.
import type { Metadata } from 'next';
import { ShopSearchPage, shopSearchMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ q?: string | string[]; sort?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await shopSearchMetadata(shop, 'en')), robots: { index: false, follow: true } };
}

export default async function Page({ searchParams }: Props) {
  const { q, sort } = await searchParams;
  return <ShopSearchPage shop={shop} locale="en" query={(Array.isArray(q) ? q[0] : q) || ''} sort={Array.isArray(sort) ? sort[0] : sort} renderSchema={(items) => <PageSchema items={items} locale="en" />} />;
}
