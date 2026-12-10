// /es/shop/cart: see app/(en)/shop/cart/page.tsx (noindex, follow; static shell, the cart loads from the API).
import type { Metadata } from 'next';
import { ShopCartPage, shopCartMetadata } from '@snooze-mattress-wellness/shop';
import { PageSchema } from '@/components/PageSchema';
import { shop } from '@/lib/shop';

export async function generateMetadata(): Promise<Metadata> {
  return { ...(await shopCartMetadata(shop, 'es')), robots: { index: false, follow: true } };
}

export default function Page() {
  return <ShopCartPage shop={shop} locale="es" renderSchema={(items) => <PageSchema items={items} locale="es" />} />;
}
