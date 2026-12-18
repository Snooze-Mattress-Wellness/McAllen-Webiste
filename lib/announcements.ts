import type { Locale } from '@/lib/i18n';

/* The announcement ticker items (components/AnnouncementTicker.tsx, the orange marquee strip directly under the
   sticky header on every page). One array per locale, in display order; the component repeats the set twice for
   the seamless loop. Keep the two locales parallel. The dated current offer is NOT a ticker item: it lives in
   lib/offer.ts and shows in the crossing-ribbons band on the home page. Only undated lines belong here. */

/* The always-on offer line (Travis, December 18, 2026): King for a Queen (Offer Calendar row CTD-03) and 0% financing
   (CTD-06), with their fine print. It has no end date. lib/ticker-offer.ts takes it from the feed when the titles of
   those two rows, joined by " · ", give exactly the English below; until then this wording is shown. The Spanish is
   Travis's exact wording (December 18, 2026, "Spanish offers go live"); the feed's Spanish titles are used only when
   they give exactly it. */
export const TICKER_OFFER: Record<Locale, string> = {
  en: 'King for a Queen on Select Mattresses · 0% Financing with Approved Credit',
  es: 'King al precio de Queen en colchones seleccionados · Financiamiento al 0% con crédito aprobado',
};
export const TICKER_OFFER_ROWS = ['CTD-03', 'CTD-06'] as const;

/** Where the offer line goes in TICKER_ITEMS. */
export const TICKER_OFFER_SLOT = '{offer}';

export const TICKER_ITEMS: Record<Locale, readonly string[]> = {
  en: [
    'Shop the Best Mattress Deals Today',
    TICKER_OFFER_SLOT,
    'Visit Snooze Mattress in McAllen today',
    // Travis's final fixes (December 14, 2026): the free-delivery-over-$999 offer is gone; the online shop's pickup + Shop Pay line instead
    'Free store pickup available · Pay over time at checkout',
  ],
  es: [
    'Aprovecha Hoy las Mejores Ofertas en Colchones',
    TICKER_OFFER_SLOT,
    'Visite hoy Snooze Mattress en McAllen',
    // flagged for approval (December 14, 2026)
    'Recogida gratis en tienda · Pague a plazos al finalizar la compra',
  ],
};
