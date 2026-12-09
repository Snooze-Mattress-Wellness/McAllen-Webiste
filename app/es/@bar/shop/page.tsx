// /es/shop: the online-offers bar in place of the ticker while SHOP_ENABLED is true; a 404 otherwise (see
// app/(en)/@bar/shop/page.tsx).
import { notFound } from 'next/navigation';
import { OffersBar } from '@snooze-mattress-wellness/shop';
import { shop } from '@/lib/shop';

export default function Bar() {
  if (!shop.enabled) notFound();
  return <OffersBar locale="es" />;
}
