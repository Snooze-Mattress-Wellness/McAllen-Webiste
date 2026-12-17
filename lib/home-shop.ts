/* The home page's Shop section (Travis's brief, December 12, 2026, mockup "Option B"): built once in
   @snooze-mattress-wellness/shop (homeShopSection: the same category list as /shop, this store's city and street from
   the store record, EN on /, ES on /es) and spliced into the converted home page's markup by components/GhlPage.tsx
   (the `slots` prop) right before the builder section named here, which puts it directly under the hero: the hero
   sections (section-aEXJsrtqRn desktop, section-EKHUaSKRzf phone) come first, then a hidden dated-offer section, then
   "If you don't Snooze, you lose!" (section-Ji7YR_oUp7 desktop; its phone twin section-6PvUGyH7jn follows it), so
   placing the section before section-Ji7YR_oUp7 lands it under the hero on every width. The id is the same on / and
   /es (the Spanish page is a copy of the English one). Another location sets its own id here.
   With SHOP_ENABLED false the package returns '' and the page is untouched. tests/shop.test.ts checks the anchor.
   The same slots carry the offer band (lib/offer.ts + lib/offer-band.ts): the server decides on every render of the home
   pages (ISR, hourly) whether the offer is running, so a finished one leaves the HTML without a deploy. */
import { homeShopSection } from '@snooze-mattress-wellness/shop';
import type { PageSlot } from '@/components/GhlPage';
import { CURRENT_OFFER } from '@/lib/offer';
import { OFFER_BAND_SLOT, offerBandHtml } from '@/lib/offer-band';
import { shop } from '@/lib/shop';

/** the builder section the Shop section goes in front of ("If you don't Snooze, you lose!", desktop) */
export const HOME_SHOP_ANCHOR = 'section-Ji7YR_oUp7';

export async function homeShopSlots(locale: 'en' | 'es'): Promise<PageSlot[]> {
  const html = await homeShopSection(shop, locale);
  const band = offerBandHtml(CURRENT_OFFER, locale);
  return [...(band ? [{ fill: OFFER_BAND_SLOT, html: band }] : []), ...(html ? [{ beforeId: HOME_SHOP_ANCHOR, html }] : [])];
}
