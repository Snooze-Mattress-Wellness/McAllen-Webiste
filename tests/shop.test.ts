// The Shop tab integration (December 2026, branch feat/shop-tab): the navigation strings, the location cookie's exact
// attributes (every one, incl. no HttpOnly), the middleware wiring and its pages-only matcher, the content group, and
// the banned in-store wording scan that also runs before every build (scripts/check-shop-wording.mjs). `npm test`.
// The package's dist is built for Next's bundler (extensionless relative imports), so its modules are read here by
// file URL (the pure cookie builder) or as text (the middleware file); the package's own suite covers the rest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { findBannedWording } from '@snooze-mattress-wellness/shop/wording';
import { checkShopWording } from '../scripts/check-shop-wording.mjs';
import { contentGroup } from '../lib/google-tag.ts';
import { ui } from '../lib/i18n.ts';
import { TICKER_ITEMS } from '../lib/announcements.ts';

const pkg = (p: string) => new URL(`../node_modules/@snooze-mattress-wellness/shop/${p}`, import.meta.url).href;
const cookies = (await import(pkg('dist/cart/cookies.js'))) as { locationCookie: (id: string, domain: string) => string; LOCATION_COOKIE: string; LOCATION_COOKIE_MAX_AGE: number };
const middlewareSource = readFileSync(new URL('../middleware.ts', import.meta.url), 'utf8');

test('nav and footer strings: Shop / Tienda, Shop online · New / Compra en línea · Nuevo', () => {
  assert.equal(ui('en').nav.shop, 'Shop');
  assert.equal(ui('es').nav.shop, 'Compra');
  assert.equal(ui('en').footer.shopOnline, 'Shop online');
  assert.equal(ui('en').footer.newBadge, 'New');
  assert.equal(ui('es').footer.shopOnline, 'Compra en línea');
  assert.equal(ui('es').footer.newBadge, 'Nuevo');
});

test('location cookie: snooze_loc=tx-mcallen; Domain=.snoozemattresscompany.com; Path=/; Max-Age=34560000; Secure; SameSite=Lax; NOT HttpOnly', () => {
  assert.equal(cookies.LOCATION_COOKIE, 'snooze_loc');
  assert.equal(cookies.LOCATION_COOKIE_MAX_AGE, 34560000);
  const cookie = cookies.locationCookie('tx-mcallen', '.snoozemattresscompany.com');
  const attrs = cookie.split(';').map((s) => s.trim());
  assert.deepEqual(attrs, ['snooze_loc=tx-mcallen', 'Domain=.snoozemattresscompany.com', 'Path=/', 'Max-Age=34560000', 'Secure', 'SameSite=Lax']);
  assert.ok(!/httponly/i.test(cookie), 'must not be HttpOnly: the main store snippet reads it with JavaScript');
});

test('middleware.ts: the package middleware (snooze_loc on every page view when enabled), with a pages-only matcher', () => {
  assert.match(middlewareSource, /from '@snooze-mattress-wellness\/shop\/middleware'/);
  // the three variables as static member reads: the only form Next's Edge runtime exposes to middleware
  for (const name of ['SHOP_ENABLED', 'SHOP_STORE_ID', 'SHOP_COOKIE_DOMAIN']) assert.match(middlewareSource, new RegExp(`${name}: process\\.env\\.${name}`), name);
  const m = middlewareSource.match(/matcher:\s*\['([^']+)'\]/);
  assert.ok(m, 'one matcher');
  // the regex Next builds from this simple matcher (path-to-regexp semantics); the source is a TS string literal, so
  // its doubled backslashes are single ones in the pattern
  const re = new RegExp(`^${m![1]!.replace(/\\\\/g, '\\')}$`);
  for (const p of ['/', '/mattresses', '/es', '/es/shop', '/shop/products/s5', '/blog/pressure-mapping-for-sleep', '/clearance']) assert.ok(re.test(p), `${p} should run the middleware`);
  for (const p of ['/api/shop/cart', '/_next/static/x.js', '/assets/filesafe/a.webp', '/brands/logos/sealy.svg', '/ghl-stub', '/snz-events.js', '/sitemap.xml', '/robots.txt', '/1x1.png']) assert.ok(!re.test(p), `${p} should not`);
});

test('content group: /shop and everything under it is "shop", Spanish too', () => {
  for (const p of ['/shop', '/shop/', '/es/shop', '/shop/products/x', '/es/shop/cart', '/shop/search']) assert.equal(contentGroup(p), 'shop', p);
  assert.equal(contentGroup('/shopping-guide'), 'other');
});

test('banned in-store wording: the scan covers the shop routes + the installed package and finds nothing; the ticker (replaced on Shop pages) is exactly what it guards against', () => {
  const { files, problems } = checkShopWording();
  assert.ok(files >= 12, `scanned ${files} files`);
  assert.deepEqual(problems, []);
  // the promo ticker carries the in-store offers: that is why Shop pages swap it for the online-offers bar
  const tickerHits = [...TICKER_ITEMS.en, ...TICKER_ITEMS.es].flatMap((s) => findBannedWording(s));
  assert.ok(tickerHits.includes('free delivery over $999') && tickerHits.includes('0%'), JSON.stringify(tickerHits));
});

/* Travis's review fixes (December 10, 2026; package 0.3.0): the cart's robots literal, the Mulberry order webhook
   route, and the package rules the site relies on (store-delivered Spring Air brands, the Google Ads click cookies). */
test('review: /shop/cart route files are noindex, follow (item 14); the Mulberry order webhook route is gone (live keys, December 12, 2026: the main store registers orders)', () => {
  for (const f of ['../app/(en)/shop/cart/page.tsx', '../app/es/shop/cart/page.tsx']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.match(src, /robots: \{ index: false, follow: true \}/, f);
    assert.doesNotMatch(src, /follow: false/, f);
  }
  assert.ok(!existsSync(new URL('../app/api/shop/mulberry', import.meta.url)), 'no Mulberry webhook route of our own: checkout and registration run on the main store');
});

test('review: the installed package is 0.3.0+: Spring Air brands are store-delivered (item 4); the ad-click cookie is 90 days, Secure, SameSite=Lax (item 15)', async () => {
  const badges = (await import(pkg('dist/delivery/badges.js'))) as { fulfillmentOf: (p: { tags: string[]; vendor: string }) => string | null; STORE_BRAND_VENDORS: string[] };
  assert.equal(badges.fulfillmentOf({ tags: ['Brand:Copper', 'Provider:SpringAir'], vendor: 'Copper' }), 'store');
  for (const v of ['Copper', 'Chattam & Wells', 'Back Supporter']) assert.ok(badges.STORE_BRAND_VENDORS.includes(v), v);
  const c = (await import(pkg('dist/cart/cookies.js'))) as { adClickCookie: (p: string, v: string) => string; AD_CLICK_COOKIE_MAX_AGE: number };
  assert.equal(c.AD_CLICK_COOKIE_MAX_AGE, 90 * 24 * 60 * 60);
  assert.equal(c.adClickCookie('gclid', 'TEST-REAL-FLOW'), 'snooze_gclid=TEST-REAL-FLOW; Path=/; Max-Age=7776000; Secure; SameSite=Lax');
  const { version } = JSON.parse(readFileSync(new URL('../node_modules/@snooze-mattress-wellness/shop/package.json', import.meta.url), 'utf8')) as { version: string };
  assert.ok(Number(version.split('.')[1]) >= 3, `package ${version}`);
});
