// The Spanish Sales page, /es/mattress-sales (Travis, December 18, 2026: "Spanish offers go live"). The shared renderer
// (lib/snooze/snooze-sales.js, unchanged) fed the feed's Spanish fields with the per-field fallback to English
// (lib/feed-es.ts), its own words swapped for Spanish (lib/snooze/sales-es.ts), Spanish SEO / FAQ / JSON-LD, and the
// build guard that keeps the renderer's English off the page (scripts/check-es-sales.mjs). Fixtures: the live feed of
// December 18, 2026 (Spanish fields filled) and the package's v2 example (no Spanish at all). `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Sales from '../lib/snooze/snooze-sales.js';
import { BRAND_PAGE_LOCATION as LOC, LOCATION } from '../lib/location.ts';
import { withLiveBrandLinks, withoutBareProducts } from '../lib/snooze/sales-site.ts';
import { DREAM_IMAGE_ES, ES_SALES_PATH, detailEs, endLabelEs, hoursSentenceEs, longDateEs, salesSEOEs, shortDateEs, spanishSalesPage } from '../lib/snooze/sales-es.ts';
import { alternateHref } from '../lib/i18n.ts';
import { legacyRedirect } from '../lib/legacy-redirects.ts';
import { ENGLISH_UI, checkBuild, englishLeft, inspectEs, offerCount } from '../scripts/check-es-sales.mjs';

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const LIVE = fixture('promo-feed.v2-es-2026-12-18.fixture.json');
const EXAMPLE = fixture('promo-feed.v2-example.fixture.json');
const CLEARANCE = fixture('clearance.example.fixture.json').items;
const SITE = LOC.site_url;
const DAYS = ['2026-12-18', '2026-12-31', '2027-01-05', '2027-01-15', '2027-02-01', '2027-03-10'];

const es = (feed: any, today: string, clearance: any[] = CLEARANCE) => spanishSalesPage(withLiveBrandLinks(feed), LOC, { today, clearance });
const en = (feed: any, today: string, clearance: any[] = CLEARANCE) => {
  const m = Sales.buildSalesModel(withLiveBrandLinks(feed), LOC, { today, clearance });
  return { m, html: Sales.renderSalesHTML(m, { assetBase: '/brands/' }) as string };
};
const textOf = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

test("the guard's list catches the renderer's English: dozens of hits on the English page", () => {
  const { html } = en(LIVE, '2026-12-31');
  const hits = englishLeft(html);
  assert.ok(hits.length >= 40, `${hits.length} of ${ENGLISH_UI.length}`);
  assert.deepEqual(englishLeft(Sales.renderSalesHTML(Sales.buildSalesModel(LIVE, LOC, { today: '2027-03-10', clearance: [] }), {})).filter((x) => x.includes('every day at')), ['every day at Snooze Mattress in'], 'the no-offer hero');
});

test('no English from the renderer on the Spanish page, any day, with or without Spanish in the feed', () => {
  for (const feed of [LIVE, EXAMPLE]) for (const today of DAYS) for (const clearance of [CLEARANCE, []]) {
    const p = es(feed, today, clearance);
    assert.deepEqual(englishLeft(p.html), [], `${feed === LIVE ? 'live' : 'example'} ${today} clearance ${clearance.length}`);
  }
});

test("every offer shows in Spanish: the same offers as the English page, the feed's Spanish text where it has it", () => {
  let checked = 0;
  for (const feed of [LIVE, EXAMPLE]) for (const today of DAYS) {
    const a = en(feed, today), b = es(feed, today);
    assert.equal(b.model.offers.length, a.m.offers.length, today);
    assert.equal(offerCount(b.html), offerCount(a.html), today);
    assert.deepEqual(b.model.offers.map((o: any) => o.id), a.m.offers.map((o: any) => o.id), 'same offers, same order');
    checked += a.m.offers.length;
  }
  assert.ok(checked > 50, `${checked} offers compared`);
  // live feed: the Spanish item text is what the page says
  const p = es(LIVE, '2026-12-18');
  const shown = textOf(p.html);
  for (const b of LIVE.promotions) for (const i of b.items) {
    if (!p.model.offers.some((o: any) => o.id === i.id)) continue;
    assert.ok(p.model.offers.find((o: any) => o.id === i.id).text === i.text_es, i.id);
  }
  for (const s of ['Venta de Fiestas y Fin de Año', 'Hasta $900', '$300 de descuento', 'Juegos Tempur-LuxeAdapt, ProBreeze, LuxeBreeze y ActiveBreeze', 'Financiamiento especial', 'Garantía de Sueño de 365 Noches']) assert.ok(shown.includes(s), s);
});

test('a blank Spanish field falls back to its English, per field; the offer still shows', () => {
  const feed = structuredClone(LIVE);
  const block = feed.promotions.find((b: any) => b.block === 'NY26-TEMPUR');
  const item = block.items.find((i: any) => i.id === 'NY26-02');
  item.text_es = '';
  block.fine_print_es = '   ';
  const tile = feed.always_on.find((o: any) => o.id === 'EVG-01');
  tile.title_es = '';
  const p = es(feed, '2026-12-18');
  const o = p.model.offers.find((x: any) => x.id === 'NY26-02');
  assert.equal(o.text, item.text, 'text: English');
  assert.equal(o.amount, item.amount_es, 'amount: still Spanish');
  assert.equal(o.detail, 'Tempur-LuxeAdapt, ProBreeze, LuxeBreeze and ActiveBreeze sets', "the renderer's English cut for English text");
  assert.equal(o.fine_print, block.fine_print, 'fine print: the block\'s English');
  const t = p.model.alwaysOn.find((x: any) => x.id === 'EVG-01');
  assert.equal(t.title, tile.title, 'title: English');
  assert.equal(t.body, tile.body_es, 'body: still Spanish');
  assert.equal(p.model.offers.length, es(LIVE, '2026-12-18').model.offers.length);
  assert.deepEqual(englishLeft(p.html), []);
});

test("Spanish detail lines, dates, hours", () => {
  assert.equal(detailEs('$300 de descuento en juegos Tempur-LuxeAdapt', '$300 de descuento'), 'Juegos Tempur-LuxeAdapt');
  assert.equal(detailEs('Ahorra hasta $900 en juegos de colchón Serta', 'Hasta $900'), 'Juegos de colchón Serta');
  assert.equal(detailEs('25% de descuento en Brooklyn Bedding', '25% de descuento'), 'Brooklyn Bedding');
  assert.equal(detailEs('20% de descuento en todos los colchones Helix', '20% de descuento'), 'Todos los colchones Helix');
  assert.equal(detailEs('$300 de descuento en juegos X', '$200 de descuento'), '$300 de descuento en juegos X', 'another figure: the whole text');
  assert.equal(detailEs('$300 de descuento en juegos X', ''), '$300 de descuento en juegos X', 'no amount: the whole text');
  assert.equal(detailEs('Save up to $700 on Serta Perfect Sleeper', 'Up to $700'), 'Serta Perfect Sleeper', 'English fallback: the renderer\'s cut');
  assert.equal(longDateEs('2027-01-05'), '5 de enero');
  assert.equal(shortDateEs('2027-09-15'), '15 sept.');
  assert.equal(endLabelEs('2026-12-18', '2026-12-18'), 'Termina hoy');
  assert.equal(endLabelEs('2026-12-19', '2026-12-18'), 'Termina mañana');
  assert.equal(endLabelEs('2027-01-05', '2026-12-18'), 'Termina el 5 de enero');
  assert.equal(hoursSentenceEs(LOCATION.openingHours), 'de lunes a sábado de 10 AM a 7 PM y el domingo de 12 a 6 PM');
});

test('what stays as it is: brand names, prices, phone, address, links, analytics attributes', () => {
  const p = es(LIVE, '2026-12-18');
  const a = en(LIVE, '2026-12-18');
  for (const s of ['Stearns &amp; Foster', 'Beautyrest', LOCATION.phone, LOCATION.street, 'href="/clearance"', 'href="/beautyrest"', 'href="tel:+19565865646"']) assert.ok(p.html.includes(s), s);
  const prices = (h: string) => [...h.matchAll(/<p class="snz-s-cprice">[\s\S]*?<\/p>/g)].map((m) => m[0]);
  assert.ok(prices(a.html).length > 0);
  assert.deepEqual(prices(p.html), prices(a.html), 'clearance prices');
  assert.ok(p.html.includes('href="/es/booking"') && !p.html.includes('href="/booking"'), 'booking: the Spanish page');
  const attrs = (h: string) => [...h.matchAll(/data-snz-(?:cta|section|promo-id|promo-name|slot|brand)="[^"]*"/g)].map((m) => m[0]).sort();
  assert.deepEqual(attrs(p.html), attrs(a.html), 'analytics attributes as on the English page');
  assert.ok(p.html.includes(`alt="${DREAM_IMAGE_ES.alt}"`));
});

test('SEO: Spanish title and description with the city, self-canonical; the hreflang pair on both pages', () => {
  for (const today of DAYS) {
    const { seo } = es(LIVE, today);
    assert.equal(seo.title, 'Ofertas en colchones en McAllen, TX | Snooze Mattress');
    assert.ok(seo.title.length <= 60);
    assert.ok(seo.description.length <= 160 && /McAllen/.test(seo.description), `${today}: ${seo.description.length} ${seo.description}`);
    assert.equal(seo.canonical, `${SITE}${ES_SALES_PATH}`);
  }
  assert.equal(es(LIVE, '2026-12-18').seo.h1, 'Venta de Fiestas y Fin de Año: Ofertas en colchones en McAllen, TX');
  const pair = 'languages: { "en-US": EN_SALES_PATH, "es-US": ES_SALES_PATH, "x-default": EN_SALES_PATH }';
  assert.ok(read('app/es/mattress-sales/page.tsx').includes(pair));
  assert.ok(read('app/(en)/mattress-sales/page.tsx').includes('languages: { "en-US": "/mattress-sales", "es-US": "/es/mattress-sales", "x-default": "/mattress-sales" }'));
  assert.match(read('app/es/mattress-sales/page.tsx'), /export const revalidate = 3600;/);
  assert.match(read('app/es/mattress-sales/page.tsx'), /<PageSchema items=\{\[withoutBareProducts\(jsonld\) as JsonLd\]\} locale="es" \/>/);
  assert.ok(!read('next.config.ts').includes("'/es/mattress-sales'"), 'no redirect');
  assert.equal(legacyRedirect('/es/mattress-sales'), null);
  assert.equal(legacyRedirect('/es/mattress-sales-7479'), '/es/mattress-sales');
  assert.equal(alternateHref('/mattress-sales', 'es'), '/es/mattress-sales');
  assert.equal(alternateHref('/es/mattress-sales', 'en'), '/mattress-sales');
});

test('JSON-LD: the English structure in Spanish; Offers = the cards, no itemOffered, no Product, only site @ids outside the page', () => {
  for (const today of DAYS) {
    const p = es(LIVE, today);
    const ld = withoutBareProducts(p.jsonld) as any;
    const s = JSON.stringify(ld);
    const types = ld['@graph'].map((n: any) => n['@type']);
    assert.deepEqual(types.slice(0, 3), ['WebPage', 'BreadcrumbList', 'FAQPage']);
    const offers = (s.match(/"@type":"Offer"/g) || []).length;
    assert.equal(offers, p.model.offers.length, today);
    assert.equal(offers, offerCount(p.html));
    assert.ok(!s.includes('itemOffered') && !s.includes('"Product"'), today);
    const page = ld['@graph'][0];
    assert.equal(page.inLanguage, 'es-US');
    assert.equal(page['@id'], `${SITE}/es/mattress-sales#webpage`);
    assert.deepEqual(ld['@graph'][1].itemListElement.map((x: any) => [x.name, x.item]), [['Inicio', `${SITE}/es`], ['Ofertas en colchones', `${SITE}/es/mattress-sales`]]);
    assert.ok(ld['@graph'][2].mainEntity.every((q: any) => q.name.startsWith('¿')), 'FAQ in Spanish');
    const defined = new Set(ld['@graph'].map((n: any) => n['@id']));
    const pointers = [...s.matchAll(/\{"@id":"([^"]+)"\}/g)].map((m) => m[1]).filter((id) => !defined.has(id));
    assert.deepEqual([...new Set(pointers)].sort(), [`${SITE}/#organization`, `${SITE}/#store`], 'the only outside @ids: PageSchema defines both on every page');
    if (offers) {
      const o = ld['@graph'].find((n: any) => n['@type'] === 'ItemList').itemListElement[0].item;
      assert.deepEqual(Object.keys(o).sort(), ['@type', 'description', 'name', 'seller', 'validFrom', 'validThrough']);
    }
  }
  const o = (withoutBareProducts(es(LIVE, '2026-12-18').jsonld) as any)['@graph'].find((n: any) => n['@type'] === 'ItemList').itemListElement.map((x: any) => x.item);
  assert.ok(o.some((x: any) => x.name === '$300 de descuento en juegos Tempur-LuxeAdapt, ProBreeze, LuxeBreeze y ActiveBreeze'), 'Spanish offer names');
});

test('the FAQ: the renderer\'s questions in Spanish; the feed\'s "{brand}" filled the Spanish way', () => {
  const html = es(LIVE, '2026-12-18').html;
  assert.ok(html.includes('<summary>¿Ofrecen financiamiento en colchones en oferta?</summary>'));
  assert.ok(html.includes('<summary>¿Cuándo termina la Venta de Fiestas y Fin de Año en Snooze Mattress en McAllen?</summary>'));
  assert.ok(html.includes('abiertos de lunes a sábado de 10 AM a 7 PM y el domingo de 12 a 6 PM.</p>'));
  assert.ok(!html.includes('{brand}'));
});

/* the build guard against a finished build's two pages */
const head = (over: Partial<Record<'lang' | 'canonical' | 'en' | 'es' | 'x', string>> = {}) => {
  const v = { lang: 'es', canonical: `${SITE}/es/mattress-sales`, en: `${SITE}/mattress-sales`, es: `${SITE}/es/mattress-sales`, x: `${SITE}/mattress-sales`, ...over };
  return `<html lang="${v.lang}"><head><link rel="icon" href="/x.png"/><link rel="canonical" href="${v.canonical}"/><link rel="alternate" hrefLang="en-US" href="${v.en}"/><link rel="alternate" hrefLang="es-US" href="${v.es}"/><link rel="alternate" hrefLang="x-default" href="${v.x}"/></head><body>`;
};
const ldScript = (ld: unknown) => `<script type="application/ld+json">${JSON.stringify(ld)}</script>`;

test('check-es-sales: passes the real pages; fails English, a wrong head, wrong JSON-LD or a missing offer', () => {
  const p = es(LIVE, '2026-12-18'), a = en(LIVE, '2026-12-18');
  const good = head() + p.html + ldScript(withoutBareProducts(p.jsonld)) + '</body></html>';
  const enPage = `<html lang="en"><body>${a.html}</body></html>`;
  assert.deepEqual(inspectEs(good, enPage), []);
  assert.ok(inspectEs(good.replace('>Ver todas las ofertas<', '>See all deals<'), enPage).some((x) => x.includes('See all deals')));
  assert.ok(inspectEs(head({ lang: 'en' }) + p.html, enPage).some((x) => x.includes('lang="es"')));
  assert.ok(inspectEs(head().replace('<link rel="icon" href="/x.png"/>', '') + p.html, enPage).some((x) => x.includes('rel="icon"')));
  assert.match(read('app/es/mattress-sales/page.tsx'), /icons: \{ icon: location\.site_icon \}/);
  assert.ok(inspectEs(head({ canonical: `${SITE}/mattress-sales` }) + p.html, enPage).some((x) => x.startsWith('canonical')));
  assert.ok(inspectEs(head({ x: `${SITE}/es/mattress-sales` }) + p.html, enPage).some((x) => x.startsWith('hreflang x-default')));
  assert.ok(inspectEs(head() + p.html + ldScript(withoutBareProducts(Sales.salesJsonLd(p.model))), enPage).some((x) => x.includes('inLanguage')));
  const oneLess = good.replace(/ data-snz-slot="brand_card"/, '');
  assert.ok(inspectEs(oneLess, enPage).some((x) => x.includes('offers, the English page has')));
  // checkBuild over a fake .next
  const root = mkdtempSync(path.join(os.tmpdir(), 'es-sales-'));
  mkdirSync(path.join(root, '.next', 'server', 'app', 'es'), { recursive: true });
  writeFileSync(path.join(root, '.next', 'routes-manifest.json'), JSON.stringify({ redirects: [] }));
  writeFileSync(path.join(root, '.next', 'server', 'app', 'mattress-sales.html'), enPage);
  writeFileSync(path.join(root, '.next', 'server', 'app', 'es', 'mattress-sales.html'), good);
  assert.deepEqual(checkBuild(root).problems, []);
  writeFileSync(path.join(root, '.next', 'server', 'app', 'es', 'mattress-sales.html'), good.replace('Última oportunidad', 'Last chance'));
  assert.deepEqual(checkBuild(root).problems, ['/es/mattress-sales: the renderer\'s English is shown: >Last chance<']);
  writeFileSync(path.join(root, '.next', 'routes-manifest.json'), JSON.stringify({ redirects: [{ source: '/es/mattress-sales', destination: '/mattress-sales' }] }));
  assert.deepEqual(checkBuild(root).problems, ['/es/mattress-sales: no Spanish page in this build (a redirect?): it must be its own page']);
});

test('the build runs the guard and uploads it', () => {
  assert.match(JSON.parse(read('package.json')).scripts.build, /&& node scripts\/check-es-sales\.mjs$/);
  assert.ok(read('.vercelignore').split(/\r?\n/).includes('!scripts/check-es-sales.mjs'));
  assert.ok(salesSEOEs(es(LIVE, '2026-12-18').model).description.includes('Venta de Fiestas y Fin de Año'));
});
