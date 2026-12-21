// The Sales page (/mattress-sales): the package renderer (lib/snooze/snooze-sales.js, unchanged) fed this site's
// location data, McAllen's clearance mapping and the live-brand-links rule (lib/snooze/sales-site.ts). Fixtures only
// (test data, never shipped): the package's v2 example feed and clearance example. The rendered page body must equal
// the package previews byte for byte, apart from the brand-card links of brand pages that aren't live here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Sales from '../lib/snooze/snooze-sales.js';
import { BRAND_PAGE_LOCATION as LOC } from '../lib/location.ts';
import { clearanceForSales, clearanceLabel, savingsPct, withLiveBrandLinks, withoutBareProducts } from '../lib/snooze/sales-site.ts';
import type { Listing } from '../lib/clearance.ts';
import { LIVE_BRANDS } from '../lib/brand-pages/brand-list.ts';

const LIVE_NAMES = new Set<string>(LIVE_BRANDS.map((b) => b.name));

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
const FEED = fixture('promo-feed.v2-example.fixture.json');
const CLEARANCE_EXAMPLE = fixture('clearance.example.fixture.json').items;
// the package previews: tools/build-sales-page.mjs output (preview mode: relative asset paths), read from the package
// folder next to this repo; the comparison is skipped where the package isn't present
const PKG = 'D:/Snooze Site/Packages/snooze-local-pages-v4';
const preview = (file: string) => { try { return readFileSync(`${PKG}/${file}`, 'utf8'); } catch { return null; } };

/* ---------- clearance mapping (B4) ---------- */
const NOW = Date.parse('2026-11-23T12:00:00-06:00');
const listing = (over: Partial<Listing>): Listing => ({
  id: 'MCA-1', category: 'mattress', brand: 'Bed Tech', model: 'BT3000', size: 'Queen', condition: 'Floor model', newInBox: false,
  retail: 1599, sale: 999, qty: 1, listed: '2026-11-19', photos: ['https://lh3.googleusercontent.com/d/abc'], description: '', status: 'available', ...over,
});

test('clearance mapping: fields, savings %, label', () => {
  const [item] = clearanceForSales([listing({})], NOW);
  assert.deepEqual(item, { id: 'MCA-1', brand: 'Bed Tech', name: 'BT3000', size: 'Queen', price: 999, retail: 1599, savings_pct: 38, qty: 1, label: 'Floor model', image: 'https://lh3.googleusercontent.com/d/abc', url: '/clearance#MCA-1' });
  assert.equal(savingsPct(1499, 899), 40);
  assert.equal(savingsPct(2699, 1850), 31);
  assert.equal(savingsPct(0, 500), 0, 'no retail');
  assert.equal(savingsPct(400, 500), 0, 'retail below sale');
  assert.equal(savingsPct(500, 500), 0);
  assert.equal(clearanceLabel('Floor model'), 'Floor model');
  assert.equal(clearanceLabel('FLOOR sample'), 'Floor model');
  assert.equal(clearanceLabel('Clearance – new in box'), 'Clearance');
  assert.equal(clearanceLabel('Open box'), 'Clearance');
  assert.equal(clearanceForSales([listing({ model: '', category: 'base' })], NOW)[0].name, 'base', 'no model: the category');
  assert.equal(clearanceForSales([listing({ photos: [] })], NOW)[0].image, '');
});

test('clearance mapping: hidden, sold (even with the SOLD ribbon still showing), qty 0 and expired listings are left out', () => {
  const items = clearanceForSales([
    listing({ id: 'ok' }),
    listing({ id: 'hidden', status: 'hidden' }),
    listing({ id: 'sold-today', status: 'sold', soldDate: '2026-11-23' }),
    listing({ id: 'qty0', qty: 0 }),
    listing({ id: 'expired', listed: '2026-10-01' }),
    listing({ id: 'recent', listed: '2026-10-28' }),
  ], NOW);
  assert.deepEqual(items.map((i) => i.id), ['ok', 'recent']);
});

test('clearance: the page shows the top 4 by savings', () => {
  const items = clearanceForSales([
    listing({ id: 'a', retail: 1000, sale: 900 }), listing({ id: 'b', retail: 1000, sale: 500 }), listing({ id: 'c', retail: 1000, sale: 700 }),
    listing({ id: 'd', retail: 1000, sale: 600 }), listing({ id: 'e', retail: 1000, sale: 800 }), listing({ id: 'f', retail: 1000, sale: 400 }),
  ], NOW);
  const m = Sales.buildSalesModel(FEED, LOC, { today: '2026-11-21', clearance: items });
  assert.deepEqual(m.clearance.map((c: { id: string }) => c.id), ['f', 'b', 'd', 'c']);
});

/* ---------- brand card links (B5) ---------- */
test('brand cards link only brand pages live here; the others say "Try {Brand} in store" -> /booking', () => {
  // the example feed leaves Beautyrest's and Serta's brand_page_url empty; the live Offer Calendar feed carries them
  const LIVE_URLS: Record<string, string> = { Beautyrest: '/beautyrest', Serta: '/serta' };
  const feed = withLiveBrandLinks({ ...FEED, brands: FEED.brands.map((b: { brand: string }) => (LIVE_URLS[b.brand] ? { ...b, brand_page_url: LIVE_URLS[b.brand] } : b)) });
  const urls = Object.fromEntries(feed.brands.map((b: { brand: string; brand_page_url: string }) => [b.brand, b.brand_page_url]));
  assert.equal(urls['Tempur-Pedic'], '/tempur-pedic');
  assert.equal(urls['Beautyrest'], '/beautyrest');
  assert.equal(urls['Serta'], '/serta');
  // Sealy and Stearns & Foster: linked once their brand page is live here (lib/brand-pages/brand-list.ts)
  for (const [name, path] of [['Sealy', '/sealy'], ['Stearns & Foster', '/stearns-foster']]) assert.equal(urls[name], LIVE_NAMES.has(name) ? path : '', name);
  assert.equal(FEED.brands.find((b: { brand: string }) => b.brand === 'Sealy').brand_page_url, '/sealy', 'the original feed is not changed');
  const html = Sales.renderSalesHTML(Sales.buildSalesModel(feed, LOC, { today: '2026-11-21', clearance: [] }), { assetBase: '/brands/' });
  assert.ok(html.includes('href="/tempur-pedic">Explore Tempur-Pedic'));
  assert.ok(html.includes('href="/beautyrest">Explore Beautyrest'));
  assert.ok(html.includes('href="/serta">Explore Serta'));
  for (const [name, path] of [['Sealy', '/sealy'], ['Stearns &amp; Foster', '/stearns-foster']]) {
    const live = LIVE_NAMES.has(name.replace('&amp;', '&'));
    assert.equal(html.includes(`href="${path}">Explore ${name}`), live, name);
    assert.equal(html.includes(`href="/booking">Try ${name} in store`), !live, name);
  }
});

test('brand cards: Copper by Spring Air (feed row "Spring Air") and King Koil link their pages once the Brands tab sets the URL; a URL that is not a live page here is dropped', () => {
  // the example and live feeds leave both URLs empty until the pages are live (COPPER.md / KING-KOIL.md step 6)
  assert.equal(FEED.brands.find((b: { brand: string }) => b.brand === 'Spring Air').brand_page_url, '');
  // Helix has had a page since December 22, 2026 (its Brands-tab URL is still empty); Brooklyn Bedding has none
  const SET: Record<string, string> = { 'Spring Air': '/copper-by-spring-air', 'King Koil': '/king-koil', Helix: '/helix', 'Brooklyn Bedding': '/brooklyn-bedding' };
  const feed = withLiveBrandLinks({ ...FEED, brands: FEED.brands.map((b: { brand: string }) => (SET[b.brand] ? { ...b, brand_page_url: SET[b.brand] } : b)) });
  const urls = Object.fromEntries(feed.brands.map((b: { brand: string; brand_page_url: string }) => [b.brand, b.brand_page_url]));
  assert.equal(urls['Spring Air'], '/copper-by-spring-air');
  assert.equal(urls['King Koil'], '/king-koil');
  assert.equal(urls['Helix'], '/helix');
  assert.equal(urls['Brooklyn Bedding'], '', 'no Brooklyn Bedding page here');
  const html = Sales.renderSalesHTML(Sales.buildSalesModel(feed, LOC, { today: '2026-11-21', clearance: [] }), { assetBase: '/brands/' });
  assert.ok(html.includes('href="/copper-by-spring-air">Explore Copper by Spring Air'));
  assert.ok(html.includes('href="/king-koil">Explore King Koil'));
  assert.ok(html.includes('href="/helix">Explore Helix'));
  assert.ok(html.includes('href="/booking">Try Brooklyn Bedding in store'));
  // as the live feed has it today (no URL yet): "Try … in store" -> /booking
  const today = Sales.renderSalesHTML(Sales.buildSalesModel(withLiveBrandLinks(FEED), LOC, { today: '2026-11-21', clearance: [] }), { assetBase: '/brands/' });
  assert.ok(today.includes('href="/booking">Try Copper by Spring Air in store'));
  assert.ok(today.includes('href="/booking">Try King Koil in store'));
  assert.ok(today.includes('href="/booking">Try Helix in store'), 'until Marketing sets brand_page_url = /helix');
});

/* ---------- dates in store time ---------- */
test('dates: an offer that ended yesterday is gone, one starting tomorrow is not shown (America/Chicago)', () => {
  const blocks = (today: string) => [...new Set(Sales.selectSalesOffers(FEED, { storeId: 'mcallen', today }).map((o: { block: string }) => o.block))];
  assert.ok(blocks('2026-12-01').includes('BF26-TEMPUR'), 'last day');
  assert.ok(!blocks('2026-12-02').includes('BF26-TEMPUR'), 'ended yesterday');
  assert.ok(!blocks('2026-12-14').includes('NY26-TEMPUR'), 'starts tomorrow');
  assert.ok(blocks('2026-12-15').includes('NY26-TEMPUR'), 'first day');
  assert.equal(Sales.todayIn('America/Chicago', new Date('2026-12-02T05:59:00Z')), '2026-12-01');
  assert.equal(Sales.todayIn('America/Chicago', new Date('2026-12-02T06:00:00Z')), '2026-12-02');
});

/* ---------- the package previews, byte for byte ---------- */
// what tools/build-sales-page.mjs does in preview mode, with this site's location, McAllen's link rule and the given clearance
function previewBody(today: string, clearance: unknown[]) {
  const feedForPage = { ...FEED, brands: (FEED.brands || []).map((b: { logo_file: string }) => ({ ...b, logo_file: b.logo_file.replace(/^\/brands\//, 'brands/') })) };
  const m = Sales.buildSalesModel(withLiveBrandLinks(feedForPage), LOC, { today, clearance });
  return Sales.renderSalesHTML(m, { assetBase: 'brands/', dreamImage: { src: 'shared/img/dream-mapping.webp', alt: "A Sleep Coach in Snooze Blues reviews a guest's Dream Mapping results on screen", w: 1000, h: 666 } });
}
const bodyOf = (html: string) => {
  const a = '<!-- ===== Site header (provided by the Snooze site layout) ===== -->\n';
  const b = '\n\t<!-- ===== Site footer (provided by the Snooze site layout) ===== -->';
  return html.slice(html.indexOf(a) + a.length, html.indexOf(b));
};
// the only intended difference: a brand whose page is not live on this site yet (Sealy, Stearns & Foster until their
// pages went live) says "Try {Brand} in store" -> /booking instead of linking its brand page
const LINK_CHANGES: [string, string][] = ([['Sealy', '/sealy', 'Sealy'], ['Stearns & Foster', '/stearns-foster', 'Stearns &amp; Foster']] as const)
  .filter(([name]) => !LIVE_NAMES.has(name))
  .map(([, path, html]) => [`<a class="snz-s-link" href="${path}">Explore ${html} <span aria-hidden="true">→</span></a>`, `<a class="snz-s-link" href="/booking">Try ${html} in store <span aria-hidden="true">→</span></a>`]);
for (const [file, today, clearance, changes] of [
  ['mcallen-mattress-sales.html', '2026-11-21', CLEARANCE_EXAMPLE, LINK_CHANGES.length],
  ['mcallen-mattress-sales-dec20.html', '2026-12-20', CLEARANCE_EXAMPLE, LINK_CHANGES.length],
  ['mcallen-mattress-sales-no-event.html', '2027-02-01', [], 0],
] as const) {
  test(`page body = package preview ${file} (today ${today}), except the ${changes} brand links`, { skip: preview(file) === null && 'package not present' }, () => {
    let expected = bodyOf(preview(file)!);
    let made = 0;
    for (const [from, to] of LINK_CHANGES) if (expected.includes(from)) { expected = expected.split(from).join(to); made++; }
    assert.equal(made, changes);
    assert.equal(previewBody(today, clearance as unknown[]), expected);
  });
}

/* ---------- JSON-LD: no bare Product (Search Console "Product snippets", November 2026) ---------- */
type Node = Record<string, any>;
const typesIn = (v: unknown, acc: string[] = []): string[] => {
  if (Array.isArray(v)) v.forEach((x) => typesIn(x, acc));
  else if (v && typeof v === 'object') { const t = (v as Node)['@type']; if (t) acc.push(...(Array.isArray(t) ? t : [t])); Object.values(v).forEach((x) => typesIn(x, acc)); }
  return acc;
};
const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

for (const today of ['2026-11-21', '2026-12-20']) {
  test(`sales JSON-LD (${today}): no Product anywhere; the ItemList keeps one Offer per visible offer, same names and dates; the other nodes unchanged`, () => {
    const m = Sales.buildSalesModel(withLiveBrandLinks(FEED), LOC, { today, clearance: [] });
    assert.ok(m.offers.length > 0, 'the example feed has offers on this date');
    const raw = Sales.salesJsonLd(m);
    // the shared code's output: one bare Product (name + brand, no offers/review/aggregateRating) per Offer
    assert.equal(typesIn(raw).filter((t) => t === 'Product').length, m.offers.length);
    const clean = withoutBareProducts(raw);
    assert.ok(!JSON.stringify(clean).includes('"Product"'), 'no Product type anywhere');
    assert.equal(clean['@context'], 'https://schema.org');
    assert.equal(clean['@graph'].length, raw['@graph'].length);
    // WebPage, BreadcrumbList, FAQPage: untouched
    for (const i of [0, 1, 2]) assert.deepEqual(clean['@graph'][i], raw['@graph'][i]);
    assert.deepEqual(clean['@graph'].map((n: Node) => n['@type']), ['WebPage', 'BreadcrumbList', 'FAQPage', 'ItemList']);
    const list = clean['@graph'][3];
    assert.equal(list['@id'], raw['@graph'][3]['@id']);
    assert.equal(list.name, raw['@graph'][3].name);
    assert.equal(list.itemListElement.length, m.offers.length, 'one Offer per offer');
    const html = decode(Sales.renderSalesHTML(m, { assetBase: '/brands/' }));
    list.itemListElement.forEach((li: Node, i: number) => {
      const before = raw['@graph'][3].itemListElement[i];
      assert.equal(li['@type'], 'ListItem');
      assert.equal(li.position, i + 1);
      assert.equal(li.item['@type'], 'Offer');
      assert.ok(!('itemOffered' in li.item), 'no itemOffered');
      // name, description, validFrom, validThrough, seller: exactly as the shared code wrote them
      const { itemOffered, ...rest } = before.item;
      assert.equal(itemOffered['@type'], 'Product');
      assert.deepEqual(li.item, rest);
      assert.equal(li.item.name, m.offers[i].text);
      assert.equal(li.item.validFrom, m.offers[i].start);
      assert.equal(li.item.validThrough, m.offers[i].end);
      assert.deepEqual(li.item.seller, { '@id': `${LOC.site_url}/#store` });
      assert.ok(html.includes(li.item.name), `"${li.item.name}" is on the page`);
    });
  });
}

test('withoutBareProducts: a no-op without bare Products; keeps a Product that has offers, review or aggregateRating; drops one in an array or with an @type list', () => {
  // no offers on this date: no ItemList, nothing to remove
  const quiet = Sales.salesJsonLd(Sales.buildSalesModel(withLiveBrandLinks(FEED), LOC, { today: '2027-02-01', clearance: [] }));
  assert.deepEqual(withoutBareProducts(quiet), quiet);
  // if the shared code stops emitting the Product: unchanged
  const offerOnly = { '@context': 'https://schema.org', '@graph': [{ '@type': 'ItemList', itemListElement: [{ '@type': 'ListItem', position: 1, item: { '@type': 'Offer', name: 'A' } }] }] };
  assert.deepEqual(withoutBareProducts(offerOnly), offerOnly);
  // a Product Google can use stays
  for (const key of ['offers', 'review', 'aggregateRating']) {
    const ok = { '@type': 'Offer', itemOffered: { '@type': 'Product', name: 'P', [key]: { '@type': 'Thing' } } };
    assert.deepEqual(withoutBareProducts(ok), ok, key);
  }
  // bare ones go, wherever they are
  assert.deepEqual(withoutBareProducts({ '@graph': [{ '@type': ['Product', 'Thing'], name: 'P' }, { '@type': 'WebPage' }] }), { '@graph': [{ '@type': 'WebPage' }] });
  // the input is not modified
  const input = { '@type': 'Offer', name: 'A', itemOffered: { '@type': 'Product', name: 'P' } };
  assert.deepEqual(withoutBareProducts(input), { '@type': 'Offer', name: 'A' });
  assert.deepEqual(input.itemOffered, { '@type': 'Product', name: 'P' });
});
