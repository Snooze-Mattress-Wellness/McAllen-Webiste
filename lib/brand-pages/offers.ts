/* A brand page's offers at one store, from the promo feed (read by lib/snooze/feed.ts getPromoFeed, which throws when
   the feed can't be read, so ISR keeps the last good page). The selection is the package's shared offer logic
   (snooze-promo.js): the vendor's promotions live today in store time, and the store's always-on offers, in feed order,
   without the ones the brand leaves out (brand.json hide_always_on, e.g. Bedgear: the mattress-only 365-Night Sleep
   Guarantee and 25 Year Warranty). The tiles feed both the Why Buy section and its FAQs, so a hidden offer is in
   neither. There is no static fallback. */
import Promo from './snooze-promo.js';
import type { AlwaysOnOffer, BrandJson, PromoFeed, Promotion } from './types.ts';

export type Offers = { promos: Promotion[]; tiles: AlwaysOnOffer[] };

export function brandOffers(brand: BrandJson, storeId: string, feed: PromoFeed, today: string = Promo.todayInStoreTime()): Offers {
  return {
    promos: Promo.selectPromotions(feed, { vendor: brand.vendor, storeId, today }),
    tiles: Promo.selectAlwaysOn(feed, { storeId, exclude: brand.hide_always_on || [] }),
  };
}

export { Promo };
