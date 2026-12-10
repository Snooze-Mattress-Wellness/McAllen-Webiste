// /shop/cart (mockup page 3): noindex, follow (Travis's review, December 10, 2026, item 14; was nofollow); not in the
// sitemap. A static shell: the cart itself loads in the browser from /api/shop/cart (the cart id is an HttpOnly cookie,
// so it survives a reload) and is never cached.
import type { Metadata } from 'next';
import { ShopCartPage, shopCartMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await shopCartMetadata(shop, 'en')), robots: { index: false, follow: true } };
}

export default function Page() {
  return <ShopCartPage shop={shop} locale="en" renderSchema={(items) => <PageSchema items={items} locale="en" />} />;
}
