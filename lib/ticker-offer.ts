import type { Locale } from '@/lib/i18n';
import { TICKER_OFFER, TICKER_OFFER_ROWS } from './announcements.ts';
import { esText, ALWAYS_ON_COLUMNS } from './feed-es.ts';

/* The ticker's offer line from the Offer Calendar feed (Travis, December 18, 2026). The line is the titles of the
   Always-On rows CTD-03 (King for a Queen) and CTD-06 (financing), joined by " · ". It comes from the feed only when
   both rows are published for this store and that English gives exactly Travis's wording (lib/announcements.ts
   TICKER_OFFER), so its fine print ("Select Mattresses", "with Approved Credit") can't drop out; otherwise the site's
   wording is shown. Spanish, the same rule: the rows' Spanish titles (lib/feed-es.ts) only when the English matches
   and they give exactly Travis's Spanish (TICKER_OFFER.es), else that wording from the site. Either way the line reads
   exactly Travis's text in both languages. Undated, like every always-on row: no expiry applies. */

export type TickerOffer = { text: string; source: 'feed' | 'site' };

type AlwaysOnRow = { id?: unknown; title?: unknown; stores?: unknown } & Record<string, unknown>;

export function tickerOffer(feed: { always_on?: unknown } | null | undefined, locale: Locale, storeId: string): TickerOffer {
  const all = Array.isArray(feed?.always_on) ? (feed.always_on as AlwaysOnRow[]) : [];
  const forStore = (r: AlwaysOnRow) => !Array.isArray(r.stores) || !r.stores.length || r.stores.includes(storeId);
  const rows = TICKER_OFFER_ROWS.map((id) => all.find((r) => r && r.id === id && forStore(r)));
  const site: TickerOffer = { text: TICKER_OFFER[locale], source: 'site' };
  if (!rows.every((r) => r && typeof r.title === 'string')) return site;
  const en = rows.map((r) => String(r!.title).trim()).join(' · ');
  if (en !== TICKER_OFFER.en) return site;
  if (locale === 'en') return { text: en, source: 'feed' };
  const es = rows.map((r) => esText(r, 'title', ALWAYS_ON_COLUMNS.title));
  return es.every(Boolean) && es.join(' · ') === TICKER_OFFER.es ? { text: TICKER_OFFER.es, source: 'feed' } : site;
}
