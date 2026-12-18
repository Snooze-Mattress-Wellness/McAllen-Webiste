// The ticker's always-on offer line (Travis, December 18, 2026): Travis's exact wording from one site constant until
// the Offer Calendar rows CTD-03 + CTD-06 give exactly that wording, then from the feed; the Spanish is Travis's exact
// wording too (December 18, 2026), from the feed's Spanish titles only when they give exactly it. Undated, so no expiry
// filter can take it out; the old wordings are gone. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TICKER_ITEMS, TICKER_OFFER, TICKER_OFFER_ROWS, TICKER_OFFER_SLOT } from '../lib/announcements.ts';
import { tickerOffer } from '../lib/ticker-offer.ts';
import { expiredPromos } from '../scripts/check-expired-promos.mjs';

const EN = 'King for a Queen on Select Mattresses · 0% Financing with Approved Credit';
const ES = 'King al precio de Queen en colchones seleccionados · Financiamiento al 0% con crédito aprobado';
const STORE = 'mcallen';
/* the Always-On rows of the live feed on December 18, 2026: CTD-03 is not published, CTD-06 is titled "Special Financing" */
const LIVE_DEC18 = { always_on: [
  { id: 'EVG-07', title: 'Free Dream Mapping', body: 'Always free, no purchase needed.', fine_print: '', stores: [] },
  { id: 'CTD-06', title: 'Special Financing', body: '0% interest for up to 60 months, no down payment.', fine_print: '0% interest with approved credit. See store for details.', stores: [] },
] };
const aligned = (over: Record<string, unknown> = {}, over6: Record<string, unknown> = {}) => ({ always_on: [
  { id: 'CTD-06', title: '0% Financing with Approved Credit', stores: [], ...over6 },
  { id: 'CTD-03', title: 'King for a Queen on Select Mattresses', stores: [], ...over },
] });

test("the site's wording is Travis's, exactly, in both languages", () => {
  assert.equal(TICKER_OFFER.en, EN);
  assert.equal(TICKER_OFFER.es, ES);
  assert.deepEqual([...TICKER_OFFER_ROWS], ['CTD-03', 'CTD-06']);
  for (const l of ['en', 'es'] as const) assert.equal(TICKER_ITEMS[l].filter((t) => t === TICKER_OFFER_SLOT).length, 1, l);
});

test("today's feed does not give the wording: the site's constant is shown", () => {
  assert.deepEqual(tickerOffer(LIVE_DEC18, 'en', STORE), { text: EN, source: 'site' });
  assert.deepEqual(tickerOffer(LIVE_DEC18, 'es', STORE), { text: TICKER_OFFER.es, source: 'site' });
  assert.deepEqual(tickerOffer(null, 'en', STORE), { text: EN, source: 'site' }, 'feed unreadable');
  assert.deepEqual(tickerOffer({}, 'en', STORE), { text: EN, source: 'site' });
});

test('the feed takes over once CTD-03 + CTD-06 give exactly the wording (in that order, whatever the row order)', () => {
  assert.deepEqual(tickerOffer(aligned(), 'en', STORE), { text: EN, source: 'feed' });
  assert.deepEqual(tickerOffer(aligned({ title: '  King for a Queen on Select Mattresses ' }), 'en', STORE), { text: EN, source: 'feed' }, 'trimmed');
  for (const t of ['King for a Queen', 'King for a Queen on select mattresses', 'King for a Queen on Select Mattresses!']) assert.equal(tickerOffer(aligned({ title: t }), 'en', STORE).source, 'site', t);
  assert.equal(tickerOffer(aligned({}, { title: '0% Financing' }), 'en', STORE).source, 'site', 'fine print missing');
  assert.equal(tickerOffer(aligned({ stores: ['brownsville'] }), 'en', STORE).source, 'site', 'CTD-03 not published for this store');
  assert.equal(tickerOffer(aligned({ stores: ['brownsville', STORE] }), 'en', STORE).source, 'feed');
});

test('Spanish: the feed\'s Spanish titles only when the English matches and they give exactly Travis\'s Spanish', () => {
  const es3 = { title_es: 'King al precio de Queen en colchones seleccionados' }, es6 = { title_es: 'Financiamiento al 0% con crédito aprobado' };
  assert.deepEqual(tickerOffer(aligned(es3, es6), 'es', STORE), { text: ES, source: 'feed' });
  assert.deepEqual(tickerOffer(aligned(es3, { web_title_es: es6.title_es }), 'es', STORE), { text: ES, source: 'feed' }, 'older spelling');
  assert.deepEqual(tickerOffer(aligned(es3), 'es', STORE), { text: ES, source: 'site' }, 'one Spanish title missing: never mixed');
  assert.deepEqual(tickerOffer(aligned({ ...es3, title: 'Other' }, es6), 'es', STORE), { text: ES, source: 'site' }, 'English not aligned');
  assert.deepEqual(tickerOffer(aligned({ title_es: 'King for a Queen en colchones seleccionados' }, es6), 'es', STORE), { text: ES, source: 'site' }, 'other Spanish wording: Travis\'s');
  assert.deepEqual(tickerOffer(LIVE_DEC18, 'es', STORE), { text: ES, source: 'site' });
});

test('undated: the expired-promo guard keeps the line, in both languages, on any day', () => {
  for (const day of ['2026-12-18T12:00:00-06:00', '2027-06-30T23:59:00-05:00']) {
    for (const l of ['en', 'es'] as const) assert.deepEqual(expiredPromos(`<span class="snooze-ticker-text">${TICKER_OFFER[l]}</span>`, new Date(day)), [], `${l} ${day}`);
  }
});

test('the old wordings are gone from the ticker, the home pages and the README (the earlier Spanish line included)', () => {
  for (const f of ['../lib/announcements.ts', '../lib/ticker-offer.ts', '../app/(en)/content.ts', '../app/es/content.ts', '../components/AnnouncementTicker.tsx', '../README.md']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.ok(!/King for a Queen Specials|King al Precio de Queen|King for a Queen en colchones/.test(src), f);
  }
});
