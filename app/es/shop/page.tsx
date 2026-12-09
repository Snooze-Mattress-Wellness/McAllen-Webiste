// /es/shop: the Spanish Shop overview (Spanish UI; product content follows Shopify, English until Spanish is published
// there). Indexable, self-canonical, hreflang pair with /shop, in the sitemap while SHOP_ENABLED is true. ISR, 10 min.
import type { Metadata } from 'next';
import { ShopOverviewPage, shopOverviewMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export const revalidate = 600;

export function generateMetadata(): Promise<Metadata> {
  return shopOverviewMetadata(shop, 'es');
}

export default function Page() {
  return <ShopOverviewPage shop={shop} locale="es" renderSchema={(items) => <PageSchema items={items} locale="es" />} />;
}
