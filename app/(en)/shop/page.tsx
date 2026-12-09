// /shop: the Shop overview (mockup page 1), the one indexable Shop page: unique local copy, self-canonical, hreflang
// pair with /es/shop, in the sitemap (app/sitemap.ts lists it while SHOP_ENABLED is true). Regenerated every 10 min
// (ISR) from the cached catalog; POST /api/shop/revalidate refreshes it at once. 404 while SHOP_ENABLED is false.
import type { Metadata } from 'next';
import { ShopOverviewPage, shopOverviewMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 600;

export function generateMetadata(): Promise<Metadata> {
  return shopOverviewMetadata(shop, 'en');
}

export default function Page() {
  return <ShopOverviewPage shop={shop} locale="en" renderSchema={(items) => <PageSchema items={items} locale="en" />} />;
}
