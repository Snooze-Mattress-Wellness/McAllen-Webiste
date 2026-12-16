// The blog's slugs and the old URLs (blog SEO plan, December 17, 2026): the EN ↔ ES pairs have one source that the
// switcher uses, and every old address answers with the FINAL page in one step, in any letter case. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOG_SLUGS, OLD_BLOG_SLUGS, blogPath } from '../lib/blog-slugs.ts';
import { CURRENT_BLOG_PATHS, legacyRedirect } from '../lib/legacy-redirects.ts';
import { alternateHref } from '../lib/i18n.ts';
import { BLOG_NAV, BLOG_NAV_ES } from '../lib/blog-nav.ts';

const keys = Object.keys(BLOG_SLUGS) as (keyof typeof BLOG_SLUGS)[];

test('the EN | ES switcher goes to the same post and back, for every post', () => {
  for (const k of keys) {
    assert.equal(alternateHref(blogPath(k, 'en'), 'es'), blogPath(k, 'es'), k);
    assert.equal(alternateHref(blogPath(k, 'es'), 'en'), blogPath(k, 'en'), k);
  }
});

test('the header links every post by its current slug, in both languages', () => {
  assert.deepEqual(BLOG_NAV.map((n) => n.href).sort(), keys.map((k) => blogPath(k, 'en')).sort());
  assert.deepEqual(BLOG_NAV_ES.map((n) => `/es${n.href}`).sort(), keys.map((k) => blogPath(k, 'es')).sort());
});

const TABLE: [string, string][] = [
  ['/post/pressure-map-for-sleep', blogPath('dreamMapping', 'en')],
  ['/es/post/pressure-map-for-sleep', blogPath('dreamMapping', 'es')],
  ['/post/Mattresses-That-Relieve-Aches', blogPath('wakingUpSore', 'en')],
  ['/es/post/Mattresses-That-Relieve-Aches', blogPath('wakingUpSore', 'es')],
  ['/post/Custom-Mattresses-Improving-Health', blogPath('customFit', 'en')],
  ['/es/post/Custom-Mattresses-Improving-Health', blogPath('customFit', 'es')],
  ['/myblog', '/blog'], ['/myblog/author/snooze', '/blog'], ['/myblog/category/sleep/2', '/blog'], ['/es/myblog/author/x', '/es/blog'],
  ['/home-page', '/'], ['/home--6581', '/'], ['/main-page', '/'], ['/main-page-sp', '/es'], ['/es/main-page', '/es'],
  ['/massage-chairs-402809', '/massage-chairs'], ['/adjustable-mattress-bases-8159', '/adjustable-mattress-bases'],
  ['/mattress-protectors-4252', '/mattress-protectors'], ['/mattress-sales-7479', '/mattress-sales'],
  ['/terms-conditions-7514', '/terms-conditions-page'], ['/terms-conditions', '/terms-conditions-page'],
  ['/es/mattress-sales-7479', '/mattress-sales'], ['/es/massage-chairs-402809', '/es/massage-chairs'], ['/pillows-sp', '/es/pillows'],
];
test('every old URL goes straight to its final page, in any letter case, with or without a trailing slash', () => {
  for (const [from, to] of TABLE) {
    for (const p of [from, from.toUpperCase(), from.toLowerCase(), `${from}/`]) assert.equal(legacyRedirect(p), to, p);
    assert.equal(legacyRedirect(to), null, `${to} must not redirect again`);
  }
  for (const locale of ['en', 'es'] as const) for (const [old, k] of Object.entries(OLD_BLOG_SLUGS[locale])) assert.equal(legacyRedirect(`${locale === 'es' ? '/es' : ''}/blog/${old}`), blogPath(k, locale));
});

test('live pages never redirect; the old opt-in addresses stay 404s', () => {
  const pages = JSON.parse(readFileSync(new URL('../lib/lastmod.json', import.meta.url), 'utf8')) as Record<string, string>;
  const skip = new Set(['/es/mattress-sales']);
  for (const p of [...Object.keys(pages).filter((p) => !skip.has(p)), ...CURRENT_BLOG_PATHS, '/blog', '/es/blog', '/shop', '/es/shop/cart', '/shop/products/summit-king-pillow', '/shop/collections/bedroom-beds', '/thank/you', '/dream/map/thank/you', '/clearance', '/giveaway-rules']) assert.equal(legacyRedirect(p), null, p);
  for (const p of ['/optin', '/optin-141009', '/thank/you-1469']) assert.equal(legacyRedirect(p), null, p);
});
