/* A promotion of this store that is not in the Offer Calendar feed: ONE place to edit (copy + dates). It shows in the
   crossing-ribbons band under the home page hero, EN + ES (lib/offer-band.ts).
   The SERVER decides whether it shows (December 17, 2026): `isOfferActive` runs every time the home pages are rendered
   (ISR, `revalidate = 3600`), in store time, so an offer appears on its start date and leaves the HTML after its end
   date without a deploy, and no script hides anything in the browser. An offer that is over is not in the HTML at all;
   scripts/check-expired-promos.mjs fails a build that still has one.
   There is no such offer now: the Black Friday Sale ended December 1, 2026. The feed's own sales (lib/snooze/feed.ts)
   are dated by the shared renderers, also on the server: /mattress-sales and the brand pages. */
export type OfferCopy = { en: string; es: string };
export type OfferConfig = {
  startDate: string; // 'YYYY-MM-DD' in store time (America/Chicago); '' = no start limit (the band announces the sale ahead of it)
  endDate: string; // 'YYYY-MM-DD'; shows through the end of this day; '' = no end date (it stays until it is removed here)
  headline: OfferCopy;
  details: OfferCopy; // the offer itself, as approved by the client; " · " separates the ribbon's items
  cta: { href: string; label: OfferCopy }; // the band is one link: its accessible name is the label + the headline
};

export const CURRENT_OFFER: OfferConfig | null = null;

const STORE_TZ = 'America/Chicago';
/** today's date (YYYY-MM-DD) in the store's time zone */
export const storeToday = (now: Date = new Date()): string => new Intl.DateTimeFormat('en-CA', { timeZone: STORE_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/** Whether a promotion's last day is over in store time. No end date = never. */
export const isExpired = (endDate: string | null | undefined, now: Date = new Date()): boolean => !!endDate && storeToday(now) > endDate.slice(0, 10);

/** Whether a promotion shows now: started, not over. */
export function isOfferActive(offer: Pick<OfferConfig, 'startDate' | 'endDate'> | null, now: Date = new Date()): boolean {
  if (!offer) return false;
  if (offer.startDate && storeToday(now) < offer.startDate) return false;
  return !isExpired(offer.endDate, now);
}
