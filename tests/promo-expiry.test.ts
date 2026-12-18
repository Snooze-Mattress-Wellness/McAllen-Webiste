// Promotions end on the server (December 17, 2026): lib/offer.ts decides in store time whether an offer runs, the home
// band is written from it (lib/offer-band.ts) into the page markup and the builder payload, the Sales page's renderer
// filters the feed the same way, and scripts/check-expired-promos.mjs fails a build that still shows a finished offer.
// `npm test`.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Sales from '../lib/snooze/snooze-sales.js';
import { CURRENT_OFFER, isExpired, isOfferActive, storeToday, type OfferConfig } from '../lib/offer.ts';
import { OFFER_BAND_SLOT, fillPlaceholder, offerBandHtml } from '../lib/offer-band.ts';

type Found = { end: string; where: string; text: string }[];
const guard = (await import('../scripts/check-expired-promos.mjs')) as { PROMO_PAGES: string[]; retiredPromoNames: (h: string) => { name: string; count: number }[]; storeDay: (d: Date) => string; expiredPromos: (h: string, now: Date) => Found; checkBuild: (root: string, now?: Date) => { problems: string[]; notes: string[] } };
const CLI = fileURLToPath(new URL('../scripts/check-expired-promos.mjs', import.meta.url));
const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const at = (s: string) => new Date(s);
const OFFER: OfferConfig = {
  startDate: '2026-11-03', endDate: '2026-12-01',
  headline: { en: 'Test Sale', es: 'Venta de prueba' },
  details: { en: 'November 3 – December 1 · See in store', es: '3 de noviembre – 1 de diciembre · Pregunte en tienda' },
  cta: { href: '/mattress-sales', label: { en: 'See the sale', es: 'Ver las ofertas' } },
};

/* ---------- the filter ---------- */
test('filter: active from its first to its last day, expired after it, not shown before it', () => {
  assert.equal(isOfferActive(OFFER, at('2026-11-20T18:00:00Z')), true);
  assert.equal(isOfferActive(OFFER, at('2026-12-17T18:00:00Z')), false);
  assert.equal(isOfferActive(OFFER, at('2026-10-20T18:00:00Z')), false);
  assert.equal(isOfferActive({ ...OFFER, startDate: '' }, at('2026-10-20T18:00:00Z')), true, 'no start date: announced ahead');
  assert.equal(isOfferActive(null), false);
});

test('filter: no end date = kept until someone removes it', () => {
  for (const end of ['', null, undefined]) assert.equal(isExpired(end, at('2030-01-01T12:00:00Z')), false);
  assert.equal(isOfferActive({ startDate: '', endDate: '' }, at('2030-01-01T12:00:00Z')), true);
});

test('filter: the day turns at midnight in McAllen, not in UTC, in winter (CST) and in summer (CDT)', () => {
  // December 1 ends at 06:00 UTC on December 2
  assert.equal(isOfferActive(OFFER, at('2026-12-02T05:59:59Z')), true);
  assert.equal(isOfferActive(OFFER, at('2026-12-02T06:00:00Z')), false);
  // July 4 ends at 05:00 UTC on July 5
  assert.equal(isExpired('2026-07-04', at('2026-07-05T04:59:59Z')), false);
  assert.equal(isExpired('2026-07-04', at('2026-07-05T05:00:00Z')), true);
  // the start is store time too
  assert.equal(isOfferActive(OFFER, at('2026-11-03T05:59:59Z')), false);
  assert.equal(isOfferActive(OFFER, at('2026-11-03T06:00:00Z')), true);
  // the Sales page's shared renderer and the build guard turn the day at the same moment
  for (const t of ['2026-12-02T05:59:59Z', '2026-12-02T06:00:00Z', '2026-07-05T04:59:59Z', '2026-07-05T05:00:00Z']) {
    assert.equal(Sales.todayIn('America/Chicago', at(t)), storeToday(at(t)), t);
    assert.equal(guard.storeDay(at(t)), storeToday(at(t)), t);
  }
});

/* ---------- the home page's band ---------- */
test('band: in the HTML only while the offer runs, EN and ES, with its end date and no script', () => {
  const on = at('2026-12-02T05:59:59Z'); const off = at('2026-12-02T06:00:00Z');
  for (const [locale, href, name, text] of [['en', '/mattress-sales', 'See the sale: Test Sale', 'November 3 – December 1'], ['es', '/es/mattress-sales', 'Ver las ofertas: Venta de prueba', '3 de noviembre – 1 de diciembre']] as const) {
    const html = offerBandHtml(OFFER, locale, on);
    assert.ok(html.startsWith(`<a class="snz-cross" href="${href}" aria-label="${name}" data-snz-cross="${locale}" data-snz-offer-end="2026-12-01">`), html.slice(0, 200));
    assert.ok(html.includes(text));
    assert.ok(!/<script/.test(html), 'nothing left to hide in the browser');
    assert.equal(offerBandHtml(OFFER, locale, off), '');
    // readable once: every other copy is aria-hidden
    const readable = html.replace(/<span class="snz-cross__rep" aria-hidden="true">[\s\S]*?<\/span><\/span><span class="snz-cross__copy" aria-hidden="true">[\s\S]*/, '');
    assert.equal(readable.split(text).length - 1, 1);
  }
  assert.equal(offerBandHtml(null, 'en'), '');
  assert.ok(!offerBandHtml({ ...OFFER, endDate: '' }, 'en', at('2030-01-01T12:00:00Z')).includes('data-snz-offer-end'));
});

test('band: the home pages carry only its placeholder, once in the markup and once in the builder payload; no page has an offer or a hide-by-date script baked in', () => {
  const band = offerBandHtml(OFFER, 'en', at('2026-11-20T18:00:00Z'));
  for (const f of ['app/(en)/content.ts', 'app/es/content.ts']) {
    const body = JSON.parse(read(f).match(/export const BODY_HTML = ("[\s\S]*");\s*$/)![1]) as string;
    const payload = (b: string) => JSON.parse(b.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)![1]) as unknown[];
    assert.equal(body.split(OFFER_BAND_SLOT).length - 1, 1, f);
    assert.equal(payload(body).filter((x) => x === OFFER_BAND_SLOT).length, 1, f);
    // filled: the same band in both, everything else as it was
    const filled = fillPlaceholder(body, OFFER_BAND_SLOT, band);
    assert.ok(!filled.includes('snz-offer-band'));
    assert.equal(filled.split(band).length - 1, 1);
    const [before, after2] = [payload(body), payload(filled)];
    assert.deepEqual(after2, before.map((x) => (x === OFFER_BAND_SLOT ? band : x)));
    assert.ok(!/snz-cross|2026-1[12]-\d\d|Black Friday/.test(body), f);
  }
  for (const f of ['app/(en)/mattresses/content.ts', 'app/es/about-us/content.ts']) assert.ok(!/snz-cross|snz-offer-band|Black Friday/.test(read(f)), f);
});

test('today: no offer is configured, or it has not ended', () => {
  assert.ok(!CURRENT_OFFER || !isExpired((CURRENT_OFFER as OfferConfig).endDate), 'remove the finished offer from lib/offer.ts');
  for (const f of ['app/(en)/page.tsx', 'app/es/page.tsx', 'app/(en)/mattress-sales/page.tsx']) assert.match(read(f), /export const revalidate = 3600;/, `${f} renders hourly, so offers end without a deploy`);
});

/* ---------- the build guard ---------- */
const NOW = at('2026-12-17T18:00:00Z');
const ends = (html: string, now = NOW) => guard.expiredPromos(html, now).map((x) => x.end);

test('guard: finds a finished offer in text (EN + ES), payloads, JSON-LD and the band', () => {
  for (const [html, end] of [
    ['<p>November 3 – December 1</p>', '2026-12-01'],
    ['<b>Through</b> <i>December 1</i>', '2026-12-01'],
    ['<p>Offer valid November 24, 2025 – December 2, 2025</p>', '2025-12-02'],
    ['<p>Sale ends Mon, 12/14</p>', '2026-12-14'],
    ['<p>December 9 – 16</p>', '2026-12-16'],
    ['<p>3 de noviembre – 1 de diciembre</p>', '2026-12-01'],
    ['<p>Del 3 al 15 de diciembre</p>', '2026-12-15'],
    ['<p>Válido hasta el 1 de diciembre de 2026</p>', '2026-12-01'],
    ['<script>["\\u003Cspan class=\\"x\\">November 3 – December 1\\u003C/span>"]</script>', '2026-12-01'],
    ['<script type="application/ld+json">{"@graph":[{"@type":"Offer","name":"A","validThrough":"2026-12-16"}]}</script>', '2026-12-16'],
    ['<script type="application/ld+json">{"@type":"SaleEvent","name":"A","endDate":"2026-12-17T05:00:00Z"}</script>', '2026-12-16'],
    ['<a data-snz-offer-end="2026-12-01">x</a>', '2026-12-01'],
  ] as const) assert.deepEqual(ends(html), [end], html);
});

test('guard: leaves running and undated offers, other dates and opening hours alone; the last day still counts', () => {
  for (const html of ['<p>Holiday Sale · Through January 5</p>', '<p>Offer valid December 15, 2026 – January 5, 2027</p>', '<p>valid through December 15, 2026 – January 5, 2027</p>', '<p>Ends Wed, 12/23</p>', '<p>December 9 – December 17</p>', '<p>hasta el 5 de enero</p>', '<p>King for a Queen Specials or 0% Financing!</p>',
    '<p>August 14, 2026 Google review</p>', '<p>October 27, 2026 · 7 min read</p>', '<p>Mon–Sat 10 AM–7 PM, Sun 12–6 PM</p>', '<p>Winter Texans stay from about October through March</p>', '<script type="application/ld+json">{"@type":"OpeningHoursSpecification","validThrough":"2026-11-26"}</script>']) assert.deepEqual(ends(html), [], html);
  assert.deepEqual(ends('<p>Through December 17</p>', at('2026-12-18T05:59:59Z')), []);
  assert.deepEqual(ends('<p>Through December 17</p>', at('2026-12-18T06:00:00Z')), ['2026-12-17']);
});

const tmp: string[] = [];
after(() => tmp.forEach((d) => rmSync(d, { recursive: true, force: true })));
function build(pages: Record<string, string>, builtAt = NOW): string {
  const root = mkdtempSync(path.join(tmpdir(), 'promo-guard-')); tmp.push(root);
  mkdirSync(path.join(root, '.next', 'server', 'app'), { recursive: true });
  writeFileSync(path.join(root, '.next', 'routes-manifest.json'), JSON.stringify({ redirects: [{ source: '/es/mattress-sales', destination: '/mattress-sales' }] }));
  for (const [p, html] of Object.entries(pages)) { const f = path.join(root, '.next', 'server', 'app', `${p === '/' ? 'index' : p.slice(1)}.html`); writeFileSync(f, html); utimesSync(f, builtAt, builtAt); }
  return root;
}
const run = (root: string) => spawnSync(process.execPath, [CLI, root], { encoding: 'utf8' });

test('guard: the build passes with running offers, fails (exit 1) with a finished one on the home or Sales page, EN or ES, or with a page it cannot see', () => {
  const fine = '<p>Through January 5</p>'; const band = offerBandHtml(OFFER, 'es', at('2026-11-20T18:00:00Z'));
  assert.deepEqual(guard.PROMO_PAGES, ['/', '/es', '/mattress-sales', '/es/mattress-sales']);
  const ok = run(build({ '/': fine, '/es': fine, '/mattress-sales': fine }));
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /check-expired-promos: OK: .*\/ clean on 2026-12-17; \/es clean on 2026-12-17; \/mattress-sales clean on 2026-12-17/);
  for (const p of ['/', '/es', '/mattress-sales']) {
    const r = run(build({ '/': fine, '/es': fine, '/mattress-sales': fine, [p]: fine + band }));
    assert.equal(r.status, 1, p);
    assert.ok(r.stderr.includes(`- ${p}: ended 2026-12-01 (store date 2026-12-17)`), r.stderr);
  }
  assert.equal(run(build({ '/': fine, '/mattress-sales': fine })).status, 1, 'no /es page');
  // judged on the day the page was built, so the same page is fine in a build of November
  assert.equal(run(build({ '/': fine, '/es': band, '/mattress-sales': fine }, at('2026-11-20T18:00:00Z'))).status, 0);
});

test('guard: the home pages (EN + ES) fail on a finished sale named anywhere, dated or not; the Sales page is judged by dates only', () => {
  const fine = '<p>Through January 5</p>';
  assert.deepEqual(guard.retiredPromoNames('<p>Black Friday Sale</p><script>{"x":"venta de black friday","y":"Viernes Negro"}</script>'), [{ name: 'Black Friday', count: 1 }, { name: 'black friday', count: 1 }, { name: 'Viernes Negro', count: 1 }]);
  for (const [p, html] of [['/', '<span>Black Friday Sale</span>'], ['/es', '<span>Venta de Black Friday</span>'], ['/es', '<span>Viernes Negro</span>']]) {
    const r = run(build({ '/': fine, '/es': fine, '/mattress-sales': fine, [p]: html }));
    assert.equal(r.status, 1, `${p} ${html}`);
    assert.match(r.stderr, new RegExp(`- ${p.replace('/', '\\/')}: names a finished sale: "(Black Friday|Viernes Negro)" ×1`), r.stderr);
  }
  assert.equal(run(build({ '/': fine, '/es': fine, '/mattress-sales': '<p>Black Friday prices are back</p>' })).status, 0, 'not a home page');
});

test("today's band: Travis's always-on line (December 18, 2026), exactly, no dates, linking to the Sales page", () => {
  const o = CURRENT_OFFER as OfferConfig;
  assert.equal(`${o.headline.en} · ${o.details.en}`, 'Current mattress deals · See in store for details');
  assert.equal(`${o.headline.es} · ${o.details.es}`, 'Ofertas actuales en colchones · Pregunte en tienda por los detalles');
  assert.equal(o.startDate, ''); assert.equal(o.endDate, ''); assert.equal(o.cta.href, '/mattress-sales');
  for (const day of ['2026-12-18T12:00:00-06:00', '2027-12-31T23:00:00-06:00']) {
    for (const l of ['en', 'es'] as const) {
      const html = offerBandHtml(o, l, at(day));
      assert.match(html, new RegExp(`href="${l === 'es' ? '/es' : ''}/mattress-sales"`));
      assert.ok(!html.includes('data-snz-offer-end'));
      assert.deepEqual(guard.expiredPromos(html, at(day)), []);
      assert.deepEqual(guard.retiredPromoNames(html), []);
    }
  }
});

test('guard: runs at the end of npm run build and is uploaded to Vercel', () => {
  assert.match(JSON.parse(read('package.json')).scripts.build, /node scripts\/check-sitemap\.mjs && node scripts\/check-sales-schema\.mjs && node scripts\/check-jsonld-ids\.mjs && node scripts\/check-expired-promos\.mjs && node scripts\/check-es-sales\.mjs$/);
  for (const f of ['check-expired-promos', 'built-pages']) assert.match(read('.vercelignore'), new RegExp(`^!scripts/${f}\\.mjs\\r?$`, 'm'));
});
