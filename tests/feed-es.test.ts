// Spanish fields in the Offer Calendar feed (Travis, December 18, 2026): lib/feed-es.ts reads the feed's "_es" fields by
// their exact names (older web_*_es spellings only as a fallback), and Travis's rule: a blank Spanish field falls back to
// the English field, per field, and every offer shows on the Spanish pages. The English pages render exactly what the
// same feed without Spanish renders. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Sales from '../lib/snooze/snooze-sales.js';
import { BRAND_PAGE_LOCATION } from '../lib/location.ts';
import type { BrandLocation, PromoFeed } from '../lib/brand-pages/types.ts';
import { BRANDS } from '../lib/brand-pages/registry.ts';
import { Promo, brandOffers } from '../lib/brand-pages/offers.ts';
import { brandFaq } from '../lib/brand-pages/faq.ts';
import { brandPageJsonLd } from '../lib/brand-pages/jsonld.ts';
import { withLiveBrandLinks, withoutBareProducts } from '../lib/snooze/sales-site.ts';
import { SPANISH_FIELDS, alwaysOnEs, esOr, esText, eventEs, fallbacks, promotionEs, spanishAlwaysOn, spanishEvent, spanishFeed, spanishPromotion } from '../lib/feed-es.ts';
import { tickerOffer } from '../lib/ticker-offer.ts';

const FEED: PromoFeed = JSON.parse(readFileSync(new URL('./fixtures/promo-feed.v2-example.fixture.json', import.meta.url), 'utf8'));
const LIVE = JSON.parse(readFileSync(new URL('./fixtures/promo-feed.v2-es-2026-12-18.fixture.json', import.meta.url), 'utf8'));
const SITE = BRAND_PAGE_LOCATION.site_url;
const LOC: BrandLocation = { ...BRAND_PAGE_LOCATION, schema_ids: { organization: `${SITE}/#organization`, website: `${SITE}/#website`, store: `${SITE}/#store` } };

/* the example feed with Spanish next to every English text, under the feed's exact names */
const es = (s: unknown) => (typeof s === 'string' && s ? `ES ${s}` : s);
function withSpanish(feed: PromoFeed): PromoFeed {
  const f = structuredClone(feed) as any;
  for (const p of f.promotions) {
    Object.assign(p, { headline_es: es(p.headline), amount_es: es(p.amount), fine_print_es: es(p.fine_print), event_es: es(p.event) });
    for (const i of p.items || []) Object.assign(i, { text_es: es(i.text), amount_es: es(i.amount), fine_print_es: es(i.fine_print) });
  }
  for (const o of f.always_on) {
    Object.assign(o, { title_es: es(o.title), body_es: es(o.body), fine_print_es: es(o.fine_print) });
    if (o.faq) Object.assign(o.faq, { q_es: es(o.faq.q), a_es: es(o.faq.a) });
  }
  for (const e of f.events || []) Object.assign(e, { name_es: es(e.name), headline_es: es(e.headline) });
  return f;
}
const SPANISH = withSpanish(FEED);

test("the feed's Spanish field names (Travis, December 18, 2026), all present in the live feed of that day", () => {
  assert.deepEqual(SPANISH_FIELDS, {
    promotions: ['event_es', 'headline_es', 'amount_es', 'fine_print_es'],
    items: ['text_es', 'amount_es', 'fine_print_es'],
    events: ['name_es', 'headline_es'],
    always_on: ['title_es', 'body_es', 'fine_print_es', 'faq.q_es', 'faq.a_es'],
  });
  const has = (rows: any[], f: string) => rows.some((r) => (f.startsWith('faq.') ? r.faq && f.slice(4) in r.faq : f in r));
  for (const f of SPANISH_FIELDS.promotions) assert.ok(has(LIVE.promotions, f), f);
  for (const f of SPANISH_FIELDS.items) assert.ok(has(LIVE.promotions.flatMap((p: any) => p.items), f), f);
  for (const f of SPANISH_FIELDS.events) assert.ok(has(LIVE.events, f), f);
  for (const f of SPANISH_FIELDS.always_on) assert.ok(has(LIVE.always_on, f), f);
});

test('reading: the exact name first, then the older spellings; trimmed; empty, blank or missing is null', () => {
  const o = SPANISH.always_on.find((x) => x.id === 'CTD-06')! as any;
  assert.deepEqual(alwaysOnEs(o), { title: `ES ${o.title}`, body: `ES ${o.body}`, fine_print: `ES ${o.fine_print}`, faq_q: `ES ${o.faq.q}`, faq_a: `ES ${o.faq.a}` });
  assert.equal(esText({ title_es: '  Financiamiento  ' }, 'title'), 'Financiamiento');
  assert.equal(esText({ web_title_es: 'Financiamiento' }, 'title', 'web_title'), 'Financiamiento', 'older spelling');
  assert.equal(esText({ title_es: 'A', web_title_es: 'B' }, 'title', 'web_title'), 'A', 'the exact name wins');
  assert.equal(esText({ title_es: ' ', web_title_es: 'B' }, 'title', 'web_title'), 'B', 'blank exact name: the older spelling');
  for (const v of ['', '   ', null, undefined, {}, []]) assert.equal(esText({ title_es: v }, 'title', 'web_title'), null, JSON.stringify(v));
  assert.equal(esText(null, 'title'), null);
  assert.deepEqual(alwaysOnEs({ id: 'X', title: 'T', faq: { q: 'Q', a: 'A' }, faq_es: { q: 'P' }, web_faq_a_es: 'R' }), { title: null, body: null, fine_print: null, faq_q: 'P', faq_a: 'R' }, 'older FAQ spellings');
  assert.deepEqual(alwaysOnEs({ id: 'X', faq: { q: 'Q', q_es: 'P1' }, faq_es: { q: 'P2' } }).faq_q, 'P1', 'faq.q_es wins');
  for (const p of FEED.promotions) {
    const r = promotionEs(p);
    assert.deepEqual({ ...r, items: [] }, { event: null, headline: null, amount: null, fine_print: null, items: [] });
  }
  for (const e of FEED.events || []) assert.deepEqual(eventEs(e), { name: null, headline: null });
  assert.equal(esOr({ text: 'English', text_es: '' }, 'text'), 'English');
  assert.equal(esOr({ text: 'English', text_es: 'Español' }, 'text'), 'Español');
});

test('per field, every offer kept: a blank Spanish field shows its English; the other fields stay Spanish', () => {
  const o = SPANISH.always_on.find((x) => x.id === 'CTD-06')! as any;
  const t = spanishAlwaysOn({ ...o, fine_print_es: '', faq: { ...o.faq, a_es: '' } }) as any;
  assert.deepEqual([t.title, t.body, t.fine_print, t.faq.q, t.faq.a], [`ES ${o.title}`, `ES ${o.body}`, o.fine_print, `ES ${o.faq.q}`, o.faq.a]);
  assert.equal(t.id, 'CTD-06'); assert.deepEqual(t.stores, o.stores);
  const block = SPANISH.promotions.find((p) => (p.items || []).length > 1)! as any;
  const b = structuredClone(block); b.items[0].text_es = ''; b.headline_es = '';
  const s = spanishPromotion(b) as any;
  assert.equal(s.items.length, block.items.length, 'no item dropped');
  assert.equal(s.items[0].text, block.items[0].text, 'its English');
  assert.equal(s.items[0].amount, block.items[0].amount ? `ES ${block.items[0].amount}` : block.items[0].amount, 'the next field still Spanish');
  assert.equal(s.headline, block.headline);
  assert.equal(s.block, block.block); assert.equal(s.start, block.start); assert.equal(s.end, block.end);
  const ev = SPANISH.events![0] as any;
  assert.deepEqual(spanishEvent({ ...ev, name_es: '' }), { ...ev, name_es: '', name: ev.name, headline: ev.headline ? `ES ${ev.headline}` : ev.headline || '' });
  // a feed with no Spanish at all: every Spanish view is the English
  for (const p of FEED.promotions) { const x = spanishPromotion(p as any) as any; assert.equal(x.headline, (p as any).headline || ''); assert.equal(x.items.length, ((p as any).items || []).length); }
  for (const a of FEED.always_on) assert.equal((spanishAlwaysOn(a as any) as any).title, (a as any).title);
});

test('spanishFeed: a copy (the input untouched), stores and brands as they are', () => {
  const before = JSON.stringify(LIVE);
  const f = spanishFeed(LIVE) as any;
  assert.equal(JSON.stringify(LIVE), before);
  assert.deepEqual(f.stores, LIVE.stores); assert.deepEqual(f.brands, LIVE.brands);
  assert.equal(f.events[0].name, LIVE.events[0].name_es);
  assert.equal(f.always_on.find((o: any) => o.id === 'CTD-06').faq.q, '¿Ofrecen financiamiento en colchones {brand}?');
  assert.deepEqual(spanishFeed({}), {});
});

test("December 18, 2026: every shown field of McAllen's live offers has its Spanish (no fallback)", () => {
  const today = '2026-12-18';
  const live = (r: any) => r.start && r.end && r.start <= today && today <= r.end;
  const blocks = LIVE.promotions.filter((b: any) => live(b) && (b.stores?.length ? b.stores.includes('mcallen') : LIVE.stores.mcallen.brands.includes(b.vendor)));
  assert.equal(blocks.length, 9);
  const missing = [
    ...blocks.flatMap((b: any) => fallbacks('promotion', b).map((f) => `${b.block} ${f}`)),
    ...blocks.flatMap((b: any) => b.items.filter(live).flatMap((i: any) => fallbacks('item', i).map((f) => `${i.id} ${f}`))),
    ...LIVE.events.filter(live).flatMap((e: any) => fallbacks('event', e)),
    ...LIVE.always_on.flatMap((o: any) => fallbacks('always_on', o).map((f) => `${o.id} ${f}`)),
  ];
  assert.deepEqual(missing, []);
  assert.deepEqual(fallbacks('item', { text: 'T', text_es: '', amount: '$1', amount_es: '$1', fine_print: '' }), ['text_es']);
});

test('rendered output is unchanged by "_es" fields: Sales page, every brand page, ticker', () => {
  for (const today of ['2026-11-21', '2026-12-18', '2027-01-02']) {
    const page = (feed: PromoFeed) => {
      const m = Sales.buildSalesModel(withLiveBrandLinks(feed), LOC, { today, clearance: [] });
      return [Sales.renderSalesHTML(m, { assetBase: '/brands/' }), JSON.stringify(withoutBareProducts(Sales.salesJsonLd(m))), JSON.stringify(Sales.salesSEO(m))].join('\n');
    };
    assert.equal(page(SPANISH), page(FEED), `Sales page on ${today}`);
    for (const [slug, brand] of Object.entries(BRANDS)) {
      const render = (feed: PromoFeed) => {
        const o = brandOffers(brand.json, LOC.store_id, feed, today);
        const faq = brandFaq(brand.json, LOC, o.tiles);
        return [Promo.renderPromotionsHTML(o.promos, { imageBase: '/x/', images: brand.json.promo_images }), Promo.renderAlwaysOnHTML(o.tiles), JSON.stringify(faq), JSON.stringify(brandPageJsonLd(brand, LOC, faq))].join('\n');
      };
      assert.equal(render(SPANISH), render(FEED), `${slug} on ${today}`);
    }
  }
  for (const locale of ['en', 'es'] as const) assert.deepEqual(tickerOffer(SPANISH, locale, LOC.store_id), tickerOffer(FEED, locale, LOC.store_id));
});
