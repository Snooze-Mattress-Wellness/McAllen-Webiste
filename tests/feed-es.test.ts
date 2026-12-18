// Spanish fields in the Offer Calendar feed (Travis, December 18, 2026): lib/feed-es.ts reads the optional "_es" fields
// (empty or missing = null), and a feed that carries them renders exactly what the same feed without them renders:
// the Sales page (HTML, JSON-LD, SEO), every brand page's offers, tiles, FAQ and JSON-LD, and the ticker. `npm test`.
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
import { SPANISH_COLUMNS, alwaysOnEs, esText, eventEs, promotionEs, spanishAlwaysOn, spanishEvent, spanishPromotion } from '../lib/feed-es.ts';
import { tickerOffer } from '../lib/ticker-offer.ts';

const FEED: PromoFeed = JSON.parse(readFileSync(new URL('./fixtures/promo-feed.v2-example.fixture.json', import.meta.url), 'utf8'));
const SITE = BRAND_PAGE_LOCATION.site_url;
const LOC: BrandLocation = { ...BRAND_PAGE_LOCATION, schema_ids: { organization: `${SITE}/#organization`, website: `${SITE}/#website`, store: `${SITE}/#store` } };

/* the same feed with Spanish next to every English text, in both spellings the reader accepts */
const es = (s: unknown) => (typeof s === 'string' && s ? `ES ${s}` : s);
function withSpanish(feed: PromoFeed): PromoFeed {
  const f = structuredClone(feed) as any;
  for (const p of f.promotions) {
    Object.assign(p, { headline_es: es(p.headline), amount_es: es(p.amount), fine_print_es: es(p.fine_print), event_es: es(p.event) });
    for (const i of p.items || []) Object.assign(i, { web_text_es: es(i.text), web_amount_es: es(i.amount), web_fine_print_es: es(i.fine_print) });
  }
  for (const o of f.always_on) {
    Object.assign(o, { title_es: es(o.title), web_body_es: es(o.body), fine_print_es: es(o.fine_print) });
    if (o.faq) o.faq_es = { q: es(o.faq.q), a: es(o.faq.a) };
  }
  for (const e of f.events || []) Object.assign(e, { name_es: es(e.name), headline_es: es(e.headline) });
  return f;
}
const SPANISH = withSpanish(FEED);

test('a row without "_es" fields parses: every Spanish field is null', () => {
  for (const o of FEED.always_on) assert.deepEqual(alwaysOnEs(o), { title: null, body: null, fine_print: null, faq_q: null, faq_a: null });
  for (const p of FEED.promotions) {
    const r = promotionEs(p);
    assert.deepEqual({ ...r, items: [] }, { headline: null, amount: null, fine_print: null, event: null, items: [] });
    assert.ok(r.items.every((i) => i.text === null && i.amount === null && i.fine_print === null));
    assert.equal(spanishPromotion(p), null, 'no Spanish: hidden, never English in a Spanish page');
  }
  for (const e of FEED.events || []) assert.deepEqual(eventEs(e), { name: null, headline: null });
  for (const o of FEED.always_on) assert.equal(spanishAlwaysOn(o), null);
});

test('a row with "_es" fields parses: either spelling, trimmed; empty, blank or missing is null', () => {
  const o = SPANISH.always_on.find((x) => x.id === 'CTD-06')!;
  assert.deepEqual(alwaysOnEs(o), { title: `ES ${o.title}`, body: `ES ${o.body}`, fine_print: `ES ${o.fine_print}`, faq_q: `ES ${o.faq.q}`, faq_a: `ES ${o.faq.a}` });
  assert.equal(esText({ title_es: '  Financiamiento  ' }, 'title'), 'Financiamiento');
  assert.equal(esText({ web_title_es: 'Financiamiento' }, 'title', 'web_title'), 'Financiamiento');
  assert.equal(esText({ title_es: 'A', web_title_es: 'B' }, 'title', 'web_title'), 'A', 'the feed key wins');
  for (const v of ['', '   ', null, undefined, {}, []]) assert.equal(esText({ title_es: v }, 'title', 'web_title'), null, JSON.stringify(v));
  assert.equal(esText(null, 'title'), null);
  assert.deepEqual(alwaysOnEs({ id: 'X', title: 'T', web_faq_q_es: 'P', web_faq_a_es: 'R' }), { title: null, body: null, fine_print: null, faq_q: 'P', faq_a: 'R' });
});

test('Spanish is all or nothing: an offer whose shown text lacks Spanish is hidden, never mixed', () => {
  const o = SPANISH.always_on.find((x) => x.id === 'CTD-06')!;
  assert.deepEqual(spanishAlwaysOn(o), { id: 'CTD-06', title: `ES ${o.title}`, body: `ES ${o.body}`, fine_print: `ES ${o.fine_print}`, faq: { q: `ES ${o.faq.q}`, a: `ES ${o.faq.a}` } });
  assert.equal(spanishAlwaysOn({ ...o, fine_print_es: '' }), null, 'English fine print with no Spanish');
  assert.deepEqual(spanishAlwaysOn({ id: 'A', title: 'T', body: '', fine_print: '', title_es: 'T es' }), { id: 'A', title: 'T es', body: '', fine_print: '', faq: null }, 'an empty English field needs no Spanish');
  const block = SPANISH.promotions.find((p) => (p.items || []).length > 1)!;
  const full = spanishPromotion(block)!;
  assert.equal(full.items.length, block.items.length);
  assert.ok(full.items.every((i: any) => i.text.startsWith('ES ')));
  const oneMissing = structuredClone(block) as any; oneMissing.items[0].web_text_es = '';
  assert.equal(spanishPromotion(oneMissing)!.items.length, block.items.length - 1, 'the untranslated item is dropped, the rest stay');
  assert.equal(spanishPromotion({ ...block, fine_print_es: null }), block.fine_print ? null : spanishPromotion(block) && spanishPromotion({ ...block, fine_print_es: null }));
  const ev = SPANISH.events![0];
  assert.deepEqual(spanishEvent(ev), { ...ev, name: `ES ${ev.name}`, headline: ev.headline ? `ES ${ev.headline}` : '' });
  assert.equal(spanishEvent({ ...ev, name_es: '' }), null);
});

test('the Spanish column names for Travis: the shopper-visible English columns + "_es"', () => {
  assert.deepEqual(SPANISH_COLUMNS, {
    'Always-On Offers': ['web_title_es', 'web_body_es', 'web_fine_print_es', 'web_faq_q_es', 'web_faq_a_es'],
    'Vendor Promotions': ['web_text_es', 'web_amount_es', 'web_fine_print_es', 'event_es'],
  });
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
