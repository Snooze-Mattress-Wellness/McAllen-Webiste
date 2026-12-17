import type { Locale } from '@/lib/i18n';

/* The announcement ticker items (components/AnnouncementTicker.tsx, the orange marquee strip directly under the
   sticky header on every page). One array per locale, in display order; the component repeats the set twice for
   the seamless loop. Keep the two locales parallel. The dated current offer is NOT a ticker item: it lives in
   lib/offer.ts and shows in the crossing-ribbons band on the home page. Only undated lines belong here. */
export const TICKER_ITEMS: Record<Locale, readonly string[]> = {
  en: [
    'Shop the Best Mattress Deals Today',
    'King for a Queen Specials or 0% Financing!',
    'Visit Snooze Mattress in McAllen today',
    // Travis's final fixes (December 14, 2026): the free-delivery-over-$999 offer is gone; the online shop's pickup + Shop Pay line instead
    'Free store pickup available · Pay over time at checkout',
  ],
  es: [
    'Aprovecha Hoy las Mejores Ofertas en Colchones',
    '¡Especiales King al Precio de Queen o Financiamiento al 0%!',
    'Visite hoy Snooze Mattress en McAllen',
    // flagged for approval (December 14, 2026)
    'Recogida gratis en tienda · Pague a plazos al finalizar la compra',
  ],
};
