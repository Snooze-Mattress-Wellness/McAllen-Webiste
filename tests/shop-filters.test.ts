// Shop filtering and sorting (package 0.2.0, December 2026): the four view routes the package middleware rewrites
// filtered/sorted URLs to (/shop/v/[state], /shop/collections/[handle]/v/[state], EN + ES), their indexing (never:
// noindex, follow; out of the sitemap), the search sort, and the URL ↔ view-path mapping the middleware uses (the
// package's pure filters module, read by file URL like the cookie builder in shop.test.ts). `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scanRoutes } from '../scripts/route-manifest.mjs';

const pkg = (p: string) => new URL(`../node_modules/@snooze-mattress-wellness/shop/${p}`, import.meta.url).href;
type State = { sort: string; filters: Record<string, string[]>; price: { gte: number | null; lte: number | null } };
const f = (await import(pkg('dist/catalog/filters.js'))) as {
  parseQuery: (q: URLSearchParams) => State; stateKey: (s: State) => string; encodeState: (s: State) => string; decodeState: (s: string) => State;
  viewPath: (path: string, s: State) => string | null; VIEW_PATH: RegExp;
};
const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const VIEW_ROUTES = [
  { file: 'app/(en)/shop/v/[state]/page.tsx', path: '/shop/v/[state]', locale: 'en', component: 'ShopOverviewPage', metadata: 'shopOverviewMetadata' },
  { file: 'app/es/shop/v/[state]/page.tsx', path: '/es/shop/v/[state]', locale: 'es', component: 'ShopOverviewPage', metadata: 'shopOverviewMetadata' },
  { file: 'app/(en)/shop/collections/[handle]/v/[state]/page.tsx', path: '/shop/collections/[handle]/v/[state]', locale: 'en', component: 'ShopCollectionPage', metadata: 'shopCollectionMetadata' },
  { file: 'app/es/shop/collections/[handle]/v/[state]/page.tsx', path: '/es/shop/collections/[handle]/v/[state]', locale: 'es', component: 'ShopCollectionPage', metadata: 'shopCollectionMetadata' },
];

test('view routes: ISR on demand (revalidate 600, no prebuilt params), the state passed to the package page and metadata, locale right', () => {
  for (const r of VIEW_ROUTES) {
    const s = src(r.file);
    assert.match(s, /export const revalidate = 600;/, r.file);
    assert.match(s, /export function generateStaticParams\(\) \{\s*return \[\];\s*\}/, `${r.file}: empty generateStaticParams (else every view renders dynamically, no-store)`);
    assert.ok(s.includes(`<${r.component} shop={shop} locale="${r.locale}"`) && s.includes('state={state}'), `${r.file}: page gets the state`);
    assert.ok(s.includes(`${r.metadata}(shop, '${r.locale}', `) && s.includes(', state)), robots: { index: false, follow: true }'), `${r.file}: metadata gets the state`);
    const other = r.locale === 'en' ? 'es' : 'en';
    assert.ok(!s.includes(`locale="${other}"`) && !s.includes(`'${other}'`), `${r.file}: one locale only`);
  }
});

test('view routes: never indexable (noindex, follow) and never in the sitemap; the sitemap\'s Shop pages stay /shop and /es/shop', () => {
  const routes = scanRoutes();
  for (const r of VIEW_ROUTES) {
    assert.match(src(r.file), /robots: \{ index: false, follow: true \}/, r.file);
    const m = routes.find((x) => x.path === r.path);
    assert.ok(m, `${r.path} in the route manifest`);
    assert.equal(m!.noindex, true, r.path);
    assert.equal(m!.sitemap, false, r.path);
  }
  const shopInSitemap = routes.filter((x) => x.sitemap && /^\/(?:es\/)?shop(?:\/|$)/.test(x.path)).map((x) => x.path);
  assert.deepEqual(shopInSitemap, ['/es/shop', '/shop']);
});

test('search routes pass ?sort= through (relevance, price ↑, price ↓)', () => {
  for (const file of ['app/(en)/shop/search/page.tsx', 'app/es/shop/search/page.tsx']) {
    const s = src(file);
    assert.match(s, /sort\?: string \| string\[\]/, file);
    assert.match(s, /sort=\{Array\.isArray\(sort\) \? sort\[0\] : sort\}/, file);
  }
});

test('URL → view path (what the middleware rewrites to): canonical, shared by equivalent URLs, only /shop and collections', () => {
  const a = f.parseQuery(new URLSearchParams('sort=price-asc&filter.v.option.size=King&filter.p.vendor=Serta&utm_source=x'));
  const b = f.parseQuery(new URLSearchParams('filter.p.vendor=serta&FILTER.V.OPTION.SIZE=king&sort=price-asc'));
  assert.equal(f.stateKey(a), 'p.vendor=serta;v.option.size=king;sort=price-asc');
  assert.equal(f.viewPath('/shop', a), f.viewPath('/shop', b));
  assert.equal(f.viewPath('/es/shop/collections/mattresses', a), `/es/shop/collections/mattresses/v/${f.encodeState(a)}`);
  assert.deepEqual(f.decodeState(f.encodeState(a)), a);
  assert.equal(f.viewPath('/shop', f.parseQuery(new URLSearchParams('utm_source=x&sort=featured'))), null, 'tracking-only / default parameters: no rewrite');
  for (const p of ['/shop', '/es/shop', '/shop/collections/mattresses', '/es/shop/collections/pillows']) assert.ok(f.VIEW_PATH.test(p), p);
  for (const p of ['/shop/search', '/shop/products/x', '/shop/cart', '/shop/v/x', '/shopping-guide']) assert.ok(!f.VIEW_PATH.test(p), p);
});

test('middleware.ts still hands every page to the package middleware (which now also rewrites filtered views)', () => {
  const m = src('middleware.ts');
  assert.match(m, /shopMiddleware\(/);
  assert.match(m, /from '@snooze-mattress-wellness\/shop\/middleware'/);
});
