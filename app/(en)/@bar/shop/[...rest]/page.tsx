// Everything under /shop (collections, products, search, cart): the online-offers bar, as for /shop; a 404 like the
// pages themselves while SHOP_ENABLED is false (see ../page.tsx).
import { notFound } from 'next/navigation';
import { OffersBar } from '@snooze-mattress-wellness/shop';
import { shop } from '@/lib/shop';

export default function Bar() {
  if (!shop.enabled) notFound();
  return <OffersBar locale="en" />;
}
