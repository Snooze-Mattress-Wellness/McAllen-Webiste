// /shop: the online-offers bar in place of the announcement ticker (@snooze-mattress-wellness/shop OffersBar), while
// SHOP_ENABLED is true. Off: this slot throws notFound() too. The shop page itself already does, but when a slot has
// its own page at the same path Next records the response as 200 with the 404 content unless every slot is not-found.
import { notFound } from 'next/navigation';
import { OffersBar } from '@snooze-mattress-wellness/shop';
import { shop } from '@/lib/shop';

export default function Bar() {
  if (!shop.enabled) notFound();
  return <OffersBar locale="en" />;
}
