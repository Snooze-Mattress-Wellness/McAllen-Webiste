// Everything under /es/shop: the online-offers bar, as for /es/shop; a 404 while SHOP_ENABLED is false.
import { notFound } from 'next/navigation';
import { OffersBar } from '@snooze-mattress-wellness/shop';
import { shop } from '@/lib/shop';

export default function Bar() {
  if (!shop.enabled) notFound();
  return <OffersBar locale="es" />;
}
