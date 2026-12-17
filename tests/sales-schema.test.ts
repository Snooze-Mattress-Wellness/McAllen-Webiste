// The Sales page's JSON-LD (/mattress-sales): an offer of the promo feed becomes a plain Offer node, never with an
// itemOffered or a Product (Search Console "Product snippets"), and the build guard (scripts/check-sales-schema.mjs)
// fails a build whose page has either, or an @id that points to nothing on the page. The mapper is the two steps app/(en)/mattress-sales/page.tsx runs: the shared
// salesJsonLd() and withoutBareProducts(). Fixtures only. `npm test`.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Sales from '../lib/snooze/snooze-sales.js';
import { BRAND_PAGE_LOCATION as LOC } from '../lib/location.ts';
import { withLiveBrandLinks, withoutBareProducts } from '../lib/snooze/sales-site.ts';

type Counts = { offers: number; itemOffered: number; products: number; defined: Set<string>; referenced: Set<string> };
const guard = (await import('../scripts/check-sales-schema.mjs')) as { SALES_PAGES: string[]; inspectJsonLd: (d: unknown) => Counts; inspectHtml: (h: string) => Counts & { problems: string[] }; checkBuild: (root: string) => { problems: string[]; notes: string[] } };
const CLI = fileURLToPath(new URL('../scripts/check-sales-schema.mjs', import.meta.url));
const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

const FEED = JSON.parse(read('tests/fixtures/promo-feed.v2-example.fixture.json'));
const model = (feed: typeof FEED, today: string) => Sales.buildSalesModel(withLiveBrandLinks(feed), LOC, { today, clearance: [] });
const mapped = (m: unknown) => withoutBareProducts(Sales.salesJsonLd(m));
/** the page's graph: components/PageSchema.tsx puts the site nodes the offers point to in front of the page's own */
const SITE = [{ '@type': 'Organization', '@id': `${LOC.site_url}/#organization`, name: 'S' }, { '@type': ['FurnitureStore', 'LocalBusiness'], '@id': `${LOC.site_url}/#store`, name: 'S', parentOrganization: { '@id': `${LOC.site_url}/#organization` }, makesOffer: { '@type': 'Offer', price: '0', name: 'Dream Mapping' } }];
const withSite = (jsonld: { '@graph': unknown[] }) => ({ '@context': 'https://schema.org', '@graph': [...SITE, ...jsonld['@graph']] });
/** the script tag as the page writes it */
const pageOf = (jsonld: unknown) => `<html><body><script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script></body></html>`;

/* ---------- the mapper ---------- */
test('offer → JSON-LD: one feed offer is exactly one Offer node (name, fine print, dates, seller), no itemOffered, no Product', () => {
  const one = { ...FEED, promotions: [{ block: 'QA-1', vendor: 'Sealy', event: 'Winter Sale', start: '2026-12-15', end: '2027-01-05', headline: 'Save on Sealy', fine_print: 'See store for details.', stores: [], items: [{ id: 'QA-1-a', text: '$100 off Sealy Albany II', start: '2026-12-15', end: '2027-01-05' }] }] };
  const m = model(one, '2026-12-17');
  assert.equal(m.offers.length, 1);
  const list = mapped(m)['@graph'].find((n: { '@type': string }) => n['@type'] === 'ItemList');
  assert.deepEqual(list.itemListElement, [{
    '@type': 'ListItem', position: 1,
    item: { '@type': 'Offer', name: '$100 off Sealy Albany II', description: m.offers[0].fine_print, validFrom: '2026-12-15', validThrough: '2027-01-05', seller: { '@id': `${LOC.site_url}/#store` } },
  }]);
});

test('offer → JSON-LD: every offer of the example feed, on sale and no-sale dates, stays clean', () => {
  for (const [today, sale] of [['2026-11-21', true], ['2026-12-20', true], ['2027-02-01', false]] as const) {
    const m = model(FEED, today);
    assert.equal(m.offers.length > 0, sale, today);
    const { offers, itemOffered, products } = guard.inspectJsonLd(mapped(m));
    assert.deepEqual([offers, itemOffered, products], [m.offers.length, 0, 0], today);
  }
});

/* ---------- the build guard ---------- */
const tmp: string[] = [];
after(() => tmp.forEach((d) => rmSync(d, { recursive: true, force: true })));
/** a finished build in miniature: the routes manifest and the prerendered pages */
function build(pages: Record<string, string>, redirects: { source: string; destination: string }[] = [{ source: '/es/mattress-sales', destination: '/mattress-sales' }]): string {
  const root = mkdtempSync(path.join(tmpdir(), 'sales-guard-')); tmp.push(root);
  mkdirSync(path.join(root, '.next', 'server', 'app', 'es'), { recursive: true });
  writeFileSync(path.join(root, '.next', 'routes-manifest.json'), JSON.stringify({ redirects }));
  for (const [p, html] of Object.entries(pages)) writeFileSync(path.join(root, '.next', 'server', 'app', `${p.slice(1)}.html`), html);
  return root;
}
const run = (root: string) => spawnSync(process.execPath, [CLI, root], { encoding: 'utf8' });
const M = model(FEED, '2026-12-20');
const GOOD = pageOf(withSite(mapped(M)));

test('guard: passes the page as it is (exit 0), with the Offer count in the log', () => {
  const r = run(build({ '/mattress-sales': GOOD }));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`check-sales-schema: OK: /mattress-sales ${M.offers.length} sale Offers, 0 itemOffered, 0 Product, all 3 referenced @ids defined; /es/mattress-sales redirects to /mattress-sales`));
});

test('guard: fails the build (exit 1) when the page drops the clean-up and writes the shared JSON-LD as it comes', () => {
  const r = run(build({ '/mattress-sales': pageOf(withSite(Sales.salesJsonLd(M))) }));
  assert.equal(r.status, 1);
  assert.ok(r.stderr.includes(`"itemOffered" ${M.offers.length} time(s)`) && r.stderr.includes(`"@type":"Product" ${M.offers.length} time(s)`), r.stderr);
});

test('guard: catches each one alone, in every spelling, and a Product the clean-up would keep', () => {
  const offer = (extra: object) => ({ '@graph': [{ '@type': 'ItemList', itemListElement: [{ '@type': 'ListItem', item: { '@type': 'Offer', name: 'A', ...extra } }] }] });
  const problems = (d: unknown) => guard.inspectHtml(pageOf(d)).problems.join('; ');
  assert.equal(problems(offer({})), '');
  assert.match(problems(offer({ itemOffered: { '@type': 'Service', name: 'S' } })), /^"itemOffered" 1 time\(s\) in the JSON-LD$/);
  for (const type of ['Product', ['Thing', 'Product'], 'https://schema.org/Product', 'schema:Product']) assert.match(problems({ '@graph': [{ '@type': type, name: 'P' }] }), /^"@type":"Product" 1 time/, String(type));
  // withoutBareProducts() keeps a Product that has a price; on the sales page the guard still refuses it
  const priced = offer({ itemOffered: { '@type': 'Product', name: 'P', offers: { '@type': 'Offer', price: '1' } } });
  assert.deepEqual(withoutBareProducts(priced), priced);
  assert.match(problems(priced), /itemOffered.*Product/);
  // every block of the page counts, and the words in visible text or in an offer's name do not
  assert.match(guard.inspectHtml(GOOD + pageOf({ '@type': 'Product' })).problems.join(), /Product/);
  assert.deepEqual(guard.inspectHtml(`<p>itemOffered "@type":"Product"</p>${pageOf(offer({ name: 'Product itemOffered' }))}`).problems, []);
});

test('guard: fails when an @id points to nothing on the page (the page without the site nodes), across blocks and nesting', () => {
  const r = run(build({ '/mattress-sales': pageOf(mapped(M)) }));
  assert.equal(r.status, 1);
  for (const id of ['#store', '#organization']) assert.ok(r.stderr.includes(`"@id" referenced but not defined on the page: ${LOC.site_url}/${id}`), r.stderr);
  const seller = { '@graph': [{ '@type': 'Offer', name: 'A', seller: { '@id': 'https://x/#store' } }] };
  assert.equal(guard.inspectHtml(pageOf(seller)).problems.length, 1);
  assert.deepEqual(guard.inspectHtml(pageOf(seller) + pageOf({ '@type': 'Store', '@id': 'https://x/#store', name: 'S' })).problems, []);
  assert.deepEqual(guard.inspectHtml(pageOf({ '@graph': [{ '@type': 'WebPage', about: { '@id': 'https://x/#a' } }, { '@type': 'Thing', image: { '@type': 'ImageObject', '@id': 'https://x/#a', url: 'u' } }] })).problems, []);
});

test('the Sales page renders the same graph component as the home page, so its #store and #organization are the same nodes', () => {
  assert.match(read('app/(en)/mattress-sales/page.tsx'), /withoutBareProducts\(Sales\.salesJsonLd\(m\)\)[\s\S]*<PageSchema items=\{\[jsonld\]\} locale="en" \/>/);
  assert.match(read('app/(en)/page.tsx'), /<PageSchema items=\{PAGE_SCHEMA\} locale="en" \/>/);
  assert.ok(!/itemOffered:/.test(read('lib/schema.ts')), 'the shared store node has no itemOffered, so it can stand on the Sales page');
});

test('guard: a Spanish sales page is checked as soon as there is one; a page that cannot be checked fails', () => {
  const bad = pageOf(withSite(Sales.salesJsonLd(M)));
  assert.deepEqual(guard.SALES_PAGES, ['/mattress-sales', '/es/mattress-sales']);
  assert.deepEqual(guard.checkBuild(build({ '/mattress-sales': GOOD, '/es/mattress-sales': GOOD }, [])).problems, []);
  assert.ok(guard.checkBuild(build({ '/mattress-sales': GOOD, '/es/mattress-sales': bad }, [])).problems.every((p) => p.startsWith('/es/mattress-sales: ')));
  assert.equal(guard.checkBuild(build({ '/mattress-sales': GOOD, '/es/mattress-sales': bad }, [])).problems.length, 2);
  assert.match(guard.checkBuild(build({ '/mattress-sales': GOOD }, [])).problems.join(), /\/es\/mattress-sales has no prerendered HTML and no redirect/);
  assert.match(guard.checkBuild(build({})).problems.join(), /\/mattress-sales has no prerendered HTML/);
  assert.match(guard.checkBuild(build({ '/mattress-sales': GOOD }, [{ source: '/es/mattress-sales', destination: '/elsewhere' }])).problems.join(), /which this guard does not check/);
  assert.match(guard.inspectHtml('<html></html>').problems.join(), /no JSON-LD/);
  assert.match(guard.inspectHtml('<script type="application/ld+json">{oops</script>').problems.join(), /does not parse/);
  // a build outside any sale passes, and says what it could not see
  assert.match(guard.checkBuild(build({ '/mattress-sales': pageOf(withSite(mapped(model(FEED, '2027-02-01')))) })).notes.join(), /WARNING: no sale Offer in this build/);
});

test('guard: runs at the end of npm run build, with the sitemap guard, and is uploaded to Vercel', () => {
  assert.match(JSON.parse(read('package.json')).scripts.build, /next build && node scripts\/check-sitemap\.mjs && node scripts\/check-sales-schema\.mjs && /);
  assert.match(read('.vercelignore'), /^!scripts\/check-sales-schema\.mjs\r?$/m);
});
