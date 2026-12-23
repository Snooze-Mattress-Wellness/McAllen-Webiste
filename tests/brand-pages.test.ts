// The brand-page module (lib/brand-pages/): the package's brand.json + template.html rendered with the shared partials,
// FAQ links, structured data and metadata, with McAllen's values, against the package's own McAllen previews (built by
// its tools/build-page.mjs from the example feed). Node's built-in test runner: `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import type { BrandLocation, PromoFeed } from '../lib/brand-pages/types.ts';
import { BRANDS, BRAND_KEYS } from '../lib/brand-pages/registry.ts';
import { answerSegments, brandFaq, listAnd, plainText } from '../lib/brand-pages/faq.ts';
import { brandPageJsonLd } from '../lib/brand-pages/jsonld.ts';
import { assetUrl, brandPage, brandScripts } from '../lib/brand-pages/page.ts';
import { brandText, renderBrandBody } from '../lib/brand-pages/render.ts';
import { PARTIALS } from '../lib/brand-pages/files.ts';
import { Promo, brandOffers } from '../lib/brand-pages/offers.ts';
import { brandPageMetadata } from '../lib/brand-pages/metadata.ts';
import { BRAND_PAGE_LOCATION, LOCATION, hoursSentence } from '../lib/location.ts';
import { BEAUTYREST_VIDEO } from '../components/brand-pages/beautyrest/video.ts';
import { SERTA_VIDEO } from '../components/brand-pages/serta/video.ts';

const TP = BRANDS['tempur-pedic'];
const BR = BRANDS.beautyrest;
const SE = BRANDS.serta;
const SF = BRANDS['stearns-foster'];
const SY = BRANDS.sealy;
const CP = BRANDS['copper-by-spring-air'];
const KK = BRANDS['king-koil'];
const SOP = BRANDS['snooze-o-pedic'];
const BG = BRANDS.bedgear;
const HX = BRANDS.helix;
const OR = BRANDS['orion-sleep-system'];
const SITE = 'https://mcallen.snoozemattresscompany.com';
const LOC: BrandLocation = { ...BRAND_PAGE_LOCATION, schema_ids: { organization: `${SITE}/#organization`, website: `${SITE}/#website`, store: `${SITE}/#store` } };
const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
/** line endings as delivered (LF): a Windows checkout (core.autocrlf) gives the package copies and fixtures CRLF */
const lf = (s: string) => s.replace(/\r\n/g, '\n');
const feed = (name: string): PromoFeed => JSON.parse(fixture(`promo-feed.${name}.fixture.json`));

/** The brand body of a package preview page (page-shell.html puts it between the header and footer comments). */
const previewBody = (html: string) => {
  const start = '\t<!-- ===== Site header goes here (provided by the Snooze site layout) ===== -->\n\n';
  const end = '\n\n\t<!-- ===== Site footer goes here (provided by the Snooze site layout) ===== -->';
  const a = html.indexOf(start), b = html.indexOf(end);
  assert.ok(a > 0 && b > a, 'preview markers');
  return html.slice(a + start.length, b);
};
/** Our body for a brand on a date, the way the package previews are built (preview paths, example feed URL). */
const ourBody = (key: keyof typeof BRANDS, f: PromoFeed, today: string, l: BrandLocation = LOC) => {
  const b = BRANDS[key];
  const { promos, tiles } = brandOffers(b.json, l.store_id, f, today);
  return renderBrandBody({ brand: b.json, template: b.template, partials: PARTIALS, location: l, promos, tiles, faq: brandFaq(b.json, l, tiles), brandBase: `brands/${b.json.slug}/`, feedUrl: 'feed/promo-feed.example.json' });
};

test('registry: Tempur-Pedic from its brand.json, vendor spelled as in the feed, assets under /brands/tempur-pedic/', () => {
  assert.deepEqual(BRAND_KEYS, ['tempur-pedic', 'beautyrest', 'serta', 'sealy', 'stearns-foster', 'copper-by-spring-air', 'king-koil', 'snooze-o-pedic', 'bedgear', 'helix', 'orion-sleep-system']);
  assert.equal(TP.json.slug, 'tempur-pedic');
  assert.equal(TP.json.vendor, 'Tempur-Pedic');
  assert.equal(TP.json.page_path, '/tempur-pedic');
  assert.equal(TP.site.promo_slot, 'tempur_promo');
  assert.equal(TP.site.wrapper_class, 'tempur-wrapper');
  assert.ok(TP.template.includes('<div class="tempur-wrapper snz-brand snz-brand--tempur-pedic">'), 'the template carries the wrapper');
  assert.deepEqual(TP.json.promo_images, { base: { file: 'base.webp', w: 1592, h: 948, alt: 'TEMPUR-Ergo ProSmart adjustable base' } });
  const p = brandPage(TP, LOC);
  assert.equal(p.url, `${SITE}/tempur-pedic`);
  assert.equal(p.img, '/brands/tempur-pedic/img/');
});

test('assets: brand.json styles in order (shared local CSS last), our scoped Swiper CSS in place of the global one', () => {
  assert.deepEqual(TP.json.styles.map((s) => assetUrl(TP, s)), [
    '/brands/tempur-pedic/css/swiper-bundle.min.css',
    '/brands/tempur-pedic/css/tempur-pedic.scoped.css',
    '/brands/tempur-pedic/css/snooze-tempur-overrides.css',
    '/brands/shared/css/snooze-brand-local.css',
  ]);
  assert.deepEqual((TP.json.preload_images || []).map((p) => [assetUrl(TP, p.href), p.media]), [
    ['/brands/tempur-pedic/img/bg_header.webp', '(min-width: 1024px)'],
    ['/brands/tempur-pedic/img/bg_mobile_header.webp', '(max-width: 1023px)'],
  ]);
});

test('body: byte for byte the package preview mcallen-tempur-pedic.html (example feed, November 23)', () => {
  assert.equal(lf(ourBody('tempur-pedic', feed('v2-example'), '2026-11-23')), previewBody(lf(fixture('tempur-pedic.preview.fixture.html'))));
});

test('Beautyrest body: byte for byte the package previews mcallen-beautyrest.html (Nov 23) and -dec20.html (Dec 20)', () => {
  assert.equal(lf(ourBody('beautyrest', feed('v2-example'), '2026-11-23')), previewBody(lf(fixture('beautyrest.preview.fixture.html'))));
  assert.equal(lf(ourBody('beautyrest', feed('v2-example'), '2026-12-20')), previewBody(lf(fixture('beautyrest-dec20.preview.fixture.html'))));
});

test('Beautyrest: brand.json as delivered, wrapper, assets in brand.json order, hero.webp preloaded', () => {
  assert.equal(BR.json.slug, 'beautyrest');
  assert.equal(BR.json.vendor, 'Beautyrest');
  assert.equal(BR.json.page_path, '/beautyrest');
  assert.equal(BR.site.wrapper_class, 'beautyrest-wrapper');
  assert.ok(BR.template.includes('<div class="beautyrest-wrapper snz-brand snz-brand--beautyrest">'));
  assert.deepEqual(BR.json.styles.map((x) => assetUrl(BR, x)), ['/brands/beautyrest/css/beautyrest.css', '/brands/shared/css/snooze-brand-local.css']);
  assert.deepEqual((BR.json.preload_images || []).map((p) => [assetUrl(BR, p.href), p.media]), [['/brands/beautyrest/img/hero.webp', 'all']]);
  assert.equal(brandPage(BR, LOC).url, `${SITE}/beautyrest`);
  // every image the template and the promo images name is in public/brands/beautyrest/img/
  const files = [...BR.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(BR.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/beautyrest/img/${f}`, import.meta.url)), f);
});

test('Beautyrest SEO (BEAUTYREST.md step 6): title, H1 in the hero, description, canonical, OG image, H2s; one H1', () => {
  const m = brandPageMetadata(BR, LOC);
  assert.equal(m.title, 'Beautyrest Mattresses in McAllen, TX | Snooze Mattress');
  // Travis's brand-page fixes of 2026-11-23: shortened to 152 characters for McAllen
  assert.equal(m.description, 'Try Beautyrest Black, World Class, Beautyrest and Beauty Sleep mattresses at Snooze Mattress in McAllen. Get a free Dream Mapping fitting for your body.');
  assert.equal(String(m.description).length, 152);
  assert.deepEqual(m.alternates, { canonical: `${SITE}/beautyrest` });
  assert.equal(m.openGraph?.description, 'Try Beautyrest in McAllen and get a free Dream Mapping fitting to find the right fit for your body.');
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/beautyrest/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(BR.json, 'mcallen', feed('v2-example'), '2026-11-23');
  const faq = brandFaq(BR.json, LOC, tiles);
  const html = renderBrandBody({ brand: BR.json, template: BR.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const hero = html.slice(html.indexOf('<section class="br-hero">'), html.indexOf('</section>'));
  assert.ok(hero.includes('<h1 class="snz-h1">Beautyrest Mattresses in McAllen, TX</h1>'), 'the H1 is in the hero, under the logo');
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/&reg;/g, '®')).filter((t) => t);
  assert.deepEqual(h2s, ['Try Beautyrest in McAllen', ...promos.map((b) => b.headline), 'Beautyrest® at a glance', 'Discover your best with Beautyrest', 'Customize your comfort', 'The Beautyrest difference', 'Why Buy Beautyrest at Snooze Mattress in McAllen', 'Beautyrest in McAllen: Common Questions']);
  const [, , faqPage] = brandPageJsonLd(BR, LOC, faq);
  assert.equal((faqPage.mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
});

test('Beautyrest offers: both Black Friday blocks with their photos (in the shared logic\x27s order, as on the package preview), the Holiday ones from December 15, no {brand}', () => {
  const nov = brandOffers(BR.json, 'mcallen', feed('v2-example'), '2026-11-23').promos;
  assert.deepEqual(nov.map((b) => [b.block, BR.json.promo_images![b.image!].file]), [['BF26-BEAUTYREST-WC', 'world-class.webp'], ['BF26-BEAUTYREST-BLACK', 'black.webp']]);
  const dec = brandOffers(BR.json, 'mcallen', feed('v2-example'), '2026-12-20').promos;
  assert.deepEqual(new Set(dec.map((b) => b.block)), new Set(['NY26-BEAUTYREST-BLACK', 'NY26-BEAUTYREST-WC']));
  const html = Promo.renderPromotionsHTML(nov, { imageBase: '/brands/beautyrest/img/', images: BR.json.promo_images });
  assert.ok(html.includes('src="/brands/beautyrest/img/black.webp" width="900" height="900"'));
  assert.ok(html.includes('src="/brands/beautyrest/img/world-class.webp" width="900" height="900"'));
  assert.ok(!html.includes('{brand}'));
});

test('Beautyrest hero video: the loader is on exactly when the video file is in the repo', () => {
  assert.equal(existsSync(new URL('../public/brands/beautyrest/video/beautyrest.mp4', import.meta.url)), BEAUTYREST_VIDEO);
});

test('Serta body: byte for byte the package previews mcallen-serta.html (Nov 23) and -dec20.html (Dec 20), fixes of 2026-11-23', () => {
  assert.equal(lf(ourBody('serta', feed('v2-example'), '2026-11-23')), previewBody(lf(fixture('serta.preview.fixture.html'))));
  assert.equal(lf(ourBody('serta', feed('v2-example'), '2026-12-20')), previewBody(lf(fixture('serta-dec20.preview.fixture.html'))));
});

test('Serta: brand.json as delivered, wrapper, assets in brand.json order, the hero poster preloaded per breakpoint', () => {
  assert.equal(SE.json.slug, 'serta');
  assert.equal(SE.json.vendor, 'Serta');
  assert.equal(SE.json.page_path, '/serta');
  assert.equal(SE.site.wrapper_class, 'serta-wrapper');
  assert.ok(SE.template.includes('<div class="serta-wrapper snz-brand snz-brand--serta">'));
  assert.deepEqual(SE.json.styles.map((x) => assetUrl(SE, x)), ['/brands/serta/css/serta.css', '/brands/shared/css/snooze-brand-local.css']);
  // Travis's brand-page fixes of 2026-11-23: a default promo image (the iComfort photo) for a block with no image key
  assert.deepEqual(SE.json.promo_images?.default, { file: 'icomfort.webp', w: 493, h: 402, alt: 'Serta iComfort mattress' });
  assert.deepEqual((SE.json.preload_images || []).map((p) => [assetUrl(SE, p.href), p.media]), [
    ['/brands/serta/img/hero-poster.webp', '(min-width: 768px)'],
    ['/brands/serta/img/hero-poster-mobile.webp', '(max-width: 767px)'],
  ]);
  assert.equal(brandPage(SE, LOC).url, `${SITE}/serta`);
  // the hero picture is one link to the store visit section
  assert.match(SE.template, /<a class="se-hero__media" href="#visit"/);
  const files = [...SE.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(SE.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/serta/img/${f}`, import.meta.url)), f);
});

test('Serta SEO (SERTA.md step 6): title, H1 in the bar under the hero, description, canonical, OG image, H2s; one H1', () => {
  const m = brandPageMetadata(SE, LOC);
  assert.equal(m.title, 'Serta Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(m.description, 'Try Serta iComfort, iComfortPro, iSeries NXG and Perfect Sleeper mattresses at Snooze Mattress in McAllen. Get a free Dream Mapping fitting for your body.');
  assert.deepEqual(m.alternates, { canonical: `${SITE}/serta` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/serta/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(SE.json, 'mcallen', feed('v2-example'), '2026-11-23');
  const faq = brandFaq(SE.json, LOC, tiles);
  const html = renderBrandBody({ brand: SE.json, template: SE.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const bar = html.slice(html.indexOf('<div class="se-hero__bar">'), html.indexOf('</section>'));
  assert.ok(bar.includes('<h1 class="snz-h1">Serta Mattresses in McAllen, TX</h1>'), 'the H1 is in the bar under the hero');
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').trim());
  // the offer block has no headline row: since the fix of 2026-11-23 the shared code writes "<event>: <vendor> savings"
  assert.deepEqual(h2s, ['Try Serta in McAllen', 'Black Friday Sale: Serta savings', 'The Serta advantage', 'Serta mattress collections', 'Customize your comfort', 'Reassurance so you can rest easy', 'Why Buy Serta at Snooze Mattress in McAllen', 'Serta in McAllen: Common Questions']);
  const h3s = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/&reg;|&trade;/g, '').replace(/\s+/g, ' ').trim());
  assert.deepEqual(h3s.slice(0, 8), ['Zoned comfort', 'Pressure relief', 'Cooling comfort', 'Serta iSeries NXG', 'Serta iComfort', 'Serta iComfortPro', 'Serta Perfect Sleeper', 'Serta Perfect Sleeper X']);
  const [webPage, , faqPage] = brandPageJsonLd(SE, LOC, faq);
  assert.deepEqual(webPage.about, [{ '@type': 'Brand', name: 'Serta' }, { '@id': `${SITE}/#store` }]);
  assert.equal((faqPage.mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
});

test('Serta offers: BF26-SERTA (no headline row) with its derived heading, the items\' fine print and the default iComfort photo; NY26-SERTA from December 15; no {brand}', () => {
  const nov = brandOffers(SE.json, 'mcallen', feed('v2-example'), '2026-11-23').promos;
  assert.deepEqual(nov.map((b) => b.block), ['BF26-SERTA']);
  assert.equal(nov[0].headline, '');
  assert.deepEqual(nov[0].items.map((i) => i.text), ['Save up to $700 on Serta Perfect Sleeper', 'Save up to $900 on Serta iComfort', 'Save up to $700 on Serta iSeries NXG']);
  const html = Promo.renderPromotionsHTML(nov, { imageBase: '/brands/serta/img/', images: SE.json.promo_images });
  assert.ok(html.includes('<h2>Black Friday Sale: Serta savings</h2>'));
  assert.ok(html.includes('<p class="snz-fine">Offer valid November 3 – December 1, 2026 on the models named. See store for details.</p>'));
  assert.ok(html.includes('<img src="/brands/serta/img/icomfort.webp" width="493" height="402" loading="lazy" alt="Serta iComfort mattress">'), 'no web_image on the block: the default photo');
  assert.ok(!html.includes('{brand}'));
  assert.deepEqual(brandOffers(SE.json, 'mcallen', feed('v2-example'), '2026-12-20').promos.map((b) => b.block), ['NY26-SERTA']);
});

test('Serta hero video: the loader is on exactly when the video file is in the repo', () => {
  assert.equal(existsSync(new URL('../public/brands/serta/video/serta-hero.mp4', import.meta.url)), SERTA_VIDEO);
});

test('Stearns & Foster body: byte for byte the package preview mcallen-stearns-foster.html (example feed, Nov 23)', () => {
  assert.equal(lf(ourBody('stearns-foster', feed('v2-example'), '2026-11-23')), previewBody(lf(fixture('stearns-foster.preview.fixture.html'))));
});

test('Stearns & Foster: brand.json as delivered, wrapper, styles and scripts in brand.json order', () => {
  assert.equal(SF.json.slug, 'stearns-foster');
  assert.equal(SF.json.vendor, 'Stearns & Foster');
  assert.equal(SF.json.page_path, '/stearns-foster');
  assert.equal(SF.site.wrapper_class, 'snz-brand--stearns-foster');
  assert.ok(SF.template.includes('<div class="snz-brand snz-brand--stearns-foster">'));
  assert.deepEqual(SF.json.styles.map((x) => assetUrl(SF, x)), [
    '/brands/stearns-foster/css/stearns-foster.scoped.css',
    '/brands/stearns-foster/css/aos.scoped.css',
    '/brands/stearns-foster/css/snooze-stearns-foster-overrides.css',
    '/brands/shared/css/snooze-brand-local.css',
  ]);
  // the vendor scripts as delivered, in order; the libraries load once per document, main.js on every mount;
  // snooze-promo.js is not loaded (offers are rendered on the server)
  assert.deepEqual(brandScripts(SF), [
    { src: '/brands/shared/js/swiper-bundle.min.js', once: true },
    { src: '/brands/stearns-foster/js/aos.min.js', once: true },
    { src: '/brands/stearns-foster/js/main.js', once: false },
  ]);
  assert.deepEqual(SF.json.preload_images, []);
  const files = [...SF.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(SF.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/stearns-foster/img/${f}`, import.meta.url)), f);
  for (const s of brandScripts(SF)) assert.ok(existsSync(new URL(`../public${s.src}`, import.meta.url)), s.src);
});

test('Stearns & Foster SEO: title, H1 in the hero, description, canonical, OG image; one H1; no animation in the hero', () => {
  const m = brandPageMetadata(SF, LOC);
  assert.equal(m.title, 'Stearns & Foster Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(m.description, 'Try Stearns & Foster Estate, Lux Estate, Legacy and Reserve mattresses at Snooze Mattress in McAllen. Get a free Dream Mapping fitting to find your fit.');
  assert.deepEqual(m.alternates, { canonical: `${SITE}/stearns-foster` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/stearns-foster/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(SF.json, 'mcallen', feed('v2-example'), '2026-11-23');
  const faq = brandFaq(SF.json, LOC, tiles);
  const html = renderBrandBody({ brand: SF.json, template: SF.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const hero = html.slice(html.indexOf('<section class="block-full block-full--with-bg hero'), html.indexOf('{{VISIT}}') > 0 ? undefined : html.indexOf('<section class="snz-local snz-visit"'));
  assert.ok(hero.includes('<h1 class="snz-h1">Stearns &amp; Foster Mattresses in McAllen, TX</h1>'));
  assert.ok(!hero.includes('data-aos'), 'the hero is not animated');
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  const [webPage, , faqPage] = brandPageJsonLd(SF, LOC, faq);
  assert.deepEqual(webPage.about, [{ '@type': 'Brand', name: 'Stearns & Foster' }, { '@id': `${SITE}/#store` }]);
  assert.equal((faqPage.mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
});

test('Stearns & Foster offers: BF26-STEARNS in November, NY26-STEARNS from December 15 (example feed)', () => {
  assert.deepEqual(brandOffers(SF.json, 'mcallen', feed('v2-example'), '2026-11-23').promos.map((b) => b.block), ['BF26-STEARNS']);
  assert.deepEqual(brandOffers(SF.json, 'mcallen', feed('v2-example'), '2026-12-20').promos.map((b) => b.block), ['NY26-STEARNS']);
});

test('Sealy body: byte for byte the package preview mcallen-sealy.html (example feed, Dec 20: Holiday offers)', () => {
  assert.equal(lf(ourBody('sealy', feed('v2-example'), '2026-12-20')), previewBody(lf(fixture('sealy.preview.fixture.html'))));
});

test('Sealy: brand.json as delivered, wrapper, styles and scripts in brand.json order, hero preloads', () => {
  assert.equal(SY.json.slug, 'sealy');
  assert.equal(SY.json.vendor, 'Sealy');
  assert.equal(SY.json.page_path, '/sealy');
  assert.equal(SY.site.wrapper_class, 'sealy-wrapper');
  assert.ok(SY.template.includes('<div class="sealy-wrapper snz-brand snz-brand--sealy">'));
  assert.deepEqual(SY.json.styles.map((x) => assetUrl(SY, x)), [
    '/brands/shared/css/swiper-bundle.min.css',
    '/brands/sealy/css/sealy.scoped.css',
    '/brands/sealy/css/snooze-sealy-overrides.css',
    '/brands/shared/css/snooze-brand-local.css',
  ]);
  // this site's containment for the one vendor rule that is not scoped (br { display: none } from 658px)
  assert.match(readFileSync(new URL('../public/brands/sealy/css/sealy.scoped.css', import.meta.url), 'utf8'), /\(min-width: 658px\)\s*\{\s*br\s*\{\s*display: none;/);
  assert.deepEqual(SY.site.site_styles, ['/brands/site/sealy-containment.css']);
  assert.ok(existsSync(new URL('../public/brands/site/sealy-containment.css', import.meta.url)));
  assert.deepEqual(brandScripts(SY), [
    { src: '/brands/shared/js/swiper-bundle.min.js', once: true },
    { src: '/brands/sealy/js/scripts.js', once: false },
  ]);
  assert.deepEqual((SY.json.preload_images || []).map((p) => [assetUrl(SY, p.href), p.media]), [
    ['/brands/sealy/img/bg_header.webp', '(min-width: 1024px)'],
    ['/brands/sealy/img/bg_mobile_header.webp', '(max-width: 1023px)'],
  ]);
  const files = [...SY.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(SY.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/sealy/img/${f}`, import.meta.url)), f);
  for (const x of [...SY.json.styles.map((p) => assetUrl(SY, p)), ...brandScripts(SY).map((b) => b.src)]) assert.ok(existsSync(new URL(`../public${x}`, import.meta.url)), x);
});

test('Sealy SEO and markup: title, description, canonical, OG image; one real H1, the image headings are h2.snz-hd; Copyright 2026; the YouTube embed', () => {
  const m = brandPageMetadata(SY, LOC);
  assert.equal(m.title, 'Sealy Posturepedic Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(m.description, 'Try Sealy Posturepedic and Sealy Essentials mattresses at Snooze Mattress in McAllen. Get a free Dream Mapping fitting to find the right fit for your body.');
  assert.deepEqual(m.alternates, { canonical: `${SITE}/sealy` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/sealy/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(SY.json, 'mcallen', feed('v2-example'), '2026-11-23');
  const faq = brandFaq(SY.json, LOC, tiles);
  const html = renderBrandBody({ brand: SY.json, template: SY.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.ok(html.includes('<h1 class="snz-h1">Sealy Mattresses in McAllen, TX</h1>'));
  // every heading that is a picture is an h2.snz-hd with alt text (no image H1s)
  for (const h of html.matchAll(/<(h\d)([^>]*)>\s*<img[^>]*alt="([^"]*)"/g)) { assert.equal(h[1], 'h2', h[0]); assert.match(h[2], /snz-hd/); }
  assert.equal((html.match(/<h2 class="snz-hd">/g) || []).length, 3);
  assert.ok(html.includes('Copyright 2026 Sealy, Inc.') && !html.includes('2027'));
  assert.match(html, /<iframe src="https:\/\/www\.youtube-nocookie\.com\/embed\/20Es3XawcoE\?controls=0&amp;rel=0" title="Sealy Posturepedic video"/);
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  const [webPage, , faqPage] = brandPageJsonLd(SY, LOC, faq);
  assert.deepEqual(webPage.about, [{ '@type': 'Brand', name: 'Sealy' }, { '@id': `${SITE}/#store` }]);
  assert.equal((faqPage.mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
});

test('Sealy offers: BF26-SEALY in November, NY26-SEALY from December 15 (example feed)', () => {
  assert.deepEqual(brandOffers(SY.json, 'mcallen', feed('v2-example'), '2026-11-23').promos.map((b) => b.block), ['BF26-SEALY']);
  assert.deepEqual(brandOffers(SY.json, 'mcallen', feed('v2-example'), '2026-12-20').promos.map((b) => b.block), ['NY26-SEALY']);
});

/** A lossy WebP's pixel size (the VP8 frame header). */
const webpSize = (b: Buffer) => {
  assert.equal(b.toString('ascii', 0, 4) + b.toString('ascii', 8, 16), 'RIFFWEBPVP8 ', 'lossy WebP');
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
/** The text a visitor reads in a template: no comments, no tags (so no attributes), entities as written. */
const visibleText = (html: string) => html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('Copper by Spring Air body: byte for byte the package previews mcallen-copper-by-spring-air.html (Nov 24) and -dec20.html (Dec 20: empty promo slot)', () => {
  assert.equal(lf(ourBody('copper-by-spring-air', feed('v2-example'), '2026-11-24')), previewBody(lf(fixture('copper-by-spring-air.preview.fixture.html'))));
  assert.equal(lf(ourBody('copper-by-spring-air', feed('v2-example'), '2026-12-20')), previewBody(lf(fixture('copper-by-spring-air-dec20.preview.fixture.html'))));
});

test('Copper by Spring Air: brand.json as delivered (feed vendor "Spring Air"), wrapper, assets in brand.json order, the hero preloaded per breakpoint, every image present', () => {
  assert.equal(CP.json.slug, 'copper-by-spring-air');
  assert.equal(CP.json.name, 'Copper by Spring Air');
  assert.equal(CP.json.vendor, 'Spring Air');
  assert.equal(CP.json.page_path, '/copper-by-spring-air');
  assert.equal(CP.site.wrapper_class, 'copper-wrapper');
  assert.ok(CP.template.includes('<div class="copper-wrapper snz-brand snz-brand--copper-by-spring-air">'));
  assert.deepEqual(CP.json.styles.map((x) => assetUrl(CP, x)), ['/brands/copper-by-spring-air/css/copper.css', '/brands/shared/css/snooze-brand-local.css']);
  // the one script is the shared snooze-promo.js: the offers are rendered on the server, so the page loads no script
  assert.deepEqual(CP.json.scripts, ['{shared}js/snooze-promo.js']);
  assert.deepEqual(brandScripts(CP), []);
  assert.deepEqual((CP.json.preload_images || []).map((p) => [assetUrl(CP, p.href), p.media]), [
    ['/brands/copper-by-spring-air/img/hero.webp', '(min-width: 768px)'],
    ['/brands/copper-by-spring-air/img/hero-mobile.webp', '(max-width: 767px)'],
  ]);
  assert.deepEqual(CP.json.promo_images?.default, { file: 'promo.webp', w: 986, h: 804, alt: 'Copper by Spring Air Quilted mattress' });
  assert.equal(brandPage(CP, LOC).url, `${SITE}/copper-by-spring-air`);
  const files = [...CP.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(CP.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/copper-by-spring-air/img/${f}`, import.meta.url)), f);
  assert.ok(!existsSync(new URL('../public/brands/copper-by-spring-air/js', import.meta.url)), 'no js folder');
  assert.ok(!existsSync(new URL('../public/brands/copper-by-spring-air/img/_source', import.meta.url)), 'the photo originals are not shipped');
});

test('Copper pillow photos: Spring Air\'s photos at 800×600, not the package placeholders', () => {
  // the package's labelled placeholders ("PLACEHOLDER: Copper … Pillow photo (springair.com)"), by SHA-256
  const PLACEHOLDERS: Record<string, string> = {
    'pillow-standard.webp': 'c92a2a35ec6702c5d123f79449e9179cdacb5a60777c11a2072d5a99e5ac5bb7',
    'pillow-contour.webp': '6f73f86590df0d02379807daffa25a53743fbceb564be5fe1d1d5c599226e68e',
  };
  for (const [file, placeholder] of Object.entries(PLACEHOLDERS)) {
    const b = readFileSync(new URL(`../public/brands/copper-by-spring-air/img/${file}`, import.meta.url));
    assert.notEqual(createHash('sha256').update(b).digest('hex'), placeholder, file);
    assert.deepEqual(webpSize(b), [800, 600], file);
    assert.ok(!b.toString('latin1').toUpperCase().includes('PLACEHOLDER'), file);
    assert.ok(b.length > 20000, `${file}: a photo, not the flat placeholder art`);
  }
});

test('Copper SEO (COPPER.md step 5): title, H1 in the bar under the hero, description, canonical, OG image, H2/H3 outline, JSON-LD; one H1', () => {
  const m = brandPageMetadata(CP, LOC);
  assert.equal(m.title, 'Copper by Spring Air Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(String(m.title).length, 64);
  assert.equal(m.description, 'Try Copper by Spring Air Smooth Top, Quilted and Euro Top mattresses and Copper pillows at Snooze Mattress in McAllen. Get a free Dream Mapping fitting.');
  assert.equal(String(m.description).length, 152);
  assert.deepEqual(m.alternates, { canonical: `${SITE}/copper-by-spring-air` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/copper-by-spring-air/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(CP.json, 'mcallen', feed('v2-example'), '2026-11-24');
  const faq = brandFaq(CP.json, LOC, tiles);
  const html = renderBrandBody({ brand: CP.json, template: CP.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const bar = html.slice(html.indexOf('<div class="cp-hero__bar">'), html.indexOf('</section>'));
  assert.ok(bar.includes('<h1 class="snz-h1">Copper by Spring Air Mattresses in McAllen, TX</h1>'), 'the H1 is in the bar under the hero');
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  assert.ok(!html.includes('<h2></h2>'));
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(h2s, ['Try Copper by Spring Air in McAllen', 'Save up to $1,000 on Copper by Spring Air mattresses', 'What makes Copper different', 'Copper by Spring Air mattresses', 'Complete it with a Copper pillow', 'Why Buy Copper by Spring Air at Snooze Mattress in McAllen', 'Copper by Spring Air in McAllen: Common Questions']);
  const h3s = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/&reg;|&trade;/g, '').replace(/\s+/g, ' ').trim());
  assert.deepEqual(h3s.slice(0, 9), ['Copper-infused NatuVerex cover', 'Copper-infused memory foam', 'Zoned hybrid support', 'Inside a Copper hybrid', 'Copper Hybrid Smooth Top', 'Copper Hybrid Quilted', 'Copper Hybrid Euro Top', 'Copper Standard Pillow', 'Copper Contour Pillow']);
  const ld = brandPageJsonLd(CP, LOC, faq);
  assert.deepEqual(ld.map((n) => n['@type']), ['WebPage', 'BreadcrumbList', 'FAQPage']);
  assert.deepEqual(ld[0].about, [{ '@type': 'Brand', name: 'Copper by Spring Air' }, { '@id': `${SITE}/#store` }]);
  assert.equal((ld[2].mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
  assert.ok(!/"(Review|Product|Offer|AggregateRating)"/.test(JSON.stringify(ld)), 'no Review, Product or Offer schema');
});

test('Copper content rules (COPPER.md, verified, not edited): no prices or adjustable bases in the product text, the copper claims credited to Spring Air, the disclaimer', () => {
  const text = visibleText(CP.template);
  assert.ok(!text.includes('$'), 'no prices');
  assert.ok(!/adjustable/i.test(CP.template), 'no adjustable-base mention');
  assert.ok(text.includes('According to Spring Air, NatuVerex&trade; copper fabrics use a minimum of 30% copper yarn content, providing anti-inflammatory, antiviral and anti-bacterial properties'));
  assert.ok(!text.includes('98%'), 'the unsourced "kills 98% of bacteria" line is left out');
  assert.ok(text.includes('Product descriptions and claims about copper are Spring Air&rsquo;s. Copper by Spring Air mattresses and pillows are not intended to diagnose, treat or cure any condition.'));
});

test('Copper offers: BF26-COPPER in November with the default picture (promo.webp), an empty slot on December 20 (example feed)', () => {
  const nov = brandOffers(CP.json, 'mcallen', feed('v2-example'), '2026-11-24').promos;
  assert.deepEqual(nov.map((b) => b.block), ['BF26-COPPER']);
  const html = Promo.renderPromotionsHTML(nov, { imageBase: '/brands/copper-by-spring-air/img/', images: CP.json.promo_images });
  assert.ok(html.includes('<img src="/brands/copper-by-spring-air/img/promo.webp" width="986" height="804" loading="lazy" alt="Copper by Spring Air Quilted mattress">'));
  assert.ok(!html.includes('{brand}') && !html.includes('<h2></h2>'));
  assert.deepEqual(brandOffers(CP.json, 'mcallen', feed('v2-example'), '2026-12-20').promos, []);
});

test('King Koil body: byte for byte the package previews mcallen-king-koil.html (Nov 24: BF26-KINGKOIL) and -dec20.html (Dec 20: NY26-KINGKOIL)', () => {
  assert.equal(lf(ourBody('king-koil', feed('v2-example'), '2026-11-24')), previewBody(lf(fixture('king-koil.preview.fixture.html'))));
  assert.equal(lf(ourBody('king-koil', feed('v2-example'), '2026-12-20')), previewBody(lf(fixture('king-koil-dec20.preview.fixture.html'))));
});

test('King Koil: brand.json as delivered (feed vendor "King Koil"), wrapper, assets in brand.json order, the hero preloaded per breakpoint, every image present', () => {
  assert.equal(KK.json.slug, 'king-koil');
  assert.equal(KK.json.name, 'King Koil');
  assert.equal(KK.json.vendor, 'King Koil');
  assert.equal(KK.json.page_path, '/king-koil');
  assert.equal(KK.site.wrapper_class, 'kk-wrapper');
  assert.ok(KK.template.includes('<div class="kk-wrapper snz-brand snz-brand--king-koil">'));
  assert.deepEqual(KK.json.styles.map((x) => assetUrl(KK, x)), ['/brands/king-koil/css/king-koil.css', '/brands/shared/css/snooze-brand-local.css']);
  assert.deepEqual(KK.json.scripts, ['{shared}js/snooze-promo.js']);
  assert.deepEqual(brandScripts(KK), []);
  assert.deepEqual((KK.json.preload_images || []).map((p) => [assetUrl(KK, p.href), p.media]), [
    ['/brands/king-koil/img/hero.webp', '(min-width: 768px)'],
    ['/brands/king-koil/img/hero-mobile.webp', '(max-width: 767px)'],
  ]);
  assert.deepEqual(KK.json.promo_images?.default, { file: 'promo.webp', w: 986, h: 804, alt: 'King Koil FLOWT mattress' });
  assert.equal(brandPage(KK, LOC).url, `${SITE}/king-koil`);
  const files = [...KK.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(KK.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/king-koil/img/${f}`, import.meta.url)), f);
  assert.ok(!existsSync(new URL('../public/brands/king-koil/js', import.meta.url)), 'no js folder');
});

test('King Koil jump links: the two cards go to #flowt and #handcrafted; the vendor 80px margin plus the site\'s scroll padding clears the 84px sticky header', () => {
  assert.match(KK.template, /<a class="kk-pick__card" href="#flowt">/);
  assert.match(KK.template, /<a class="kk-pick__card" href="#handcrafted">/);
  assert.match(KK.template, /<section class="kk-flowt" id="flowt"/);
  assert.match(KK.template, /<section class="kk-hc" id="handcrafted"/);
  const vendor = readFileSync(new URL('../public/brands/king-koil/css/king-koil.css', import.meta.url), 'utf8');
  assert.ok(vendor.includes('.kk-wrapper .kk-flowt, .kk-wrapper .kk-hc { padding: 72px 0; scroll-margin-top: 80px; }'), 'the vendor file is unchanged');
  // html { scroll-padding-top: 96px } (80px at 1024px and below) adds to the section's margin: 176px (160px) from the top,
  // below the scrolled header (84px; 69px at 768px and below). So no override of ours (measured, November 24, 2026).
  const site = readFileSync(new URL('../overrides/global.css', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(site, /html \{[^}]*scroll-padding-top: 96px;[^}]*\}/);
  assert.match(site, /@media \(max-width: 1024px\) \{\n  html \{ scroll-padding-top: 80px; \}/);
  const ours = readFileSync(new URL('../components/brand-pages/king-koil/fonts.module.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!ours.includes('scroll-margin'), 'no override');
});

test('King Koil SEO (KING-KOIL.md step 5): title, H1 in the bar under the hero, description, canonical, OG image, H2/H3 outline, JSON-LD; one H1', () => {
  const m = brandPageMetadata(KK, LOC);
  assert.equal(m.title, 'King Koil Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(String(m.title).length, 53);
  assert.equal(m.description, 'Try King Koil FLOWT Nova and Snooze Handcrafted Preston, Paisley and Parker mattresses at Snooze Mattress in McAllen. Get a free Dream Mapping fitting.');
  assert.equal(String(m.description).length, 151);
  assert.deepEqual(m.alternates, { canonical: `${SITE}/king-koil` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/king-koil/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(KK.json, 'mcallen', feed('v2-example'), '2026-11-24');
  const faq = brandFaq(KK.json, LOC, tiles);
  const html = renderBrandBody({ brand: KK.json, template: KK.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const bar = html.slice(html.indexOf('<div class="kk-hero__bar">'), html.indexOf('</section>'));
  assert.ok(bar.includes('<h1 class="snz-h1">King Koil Mattresses in McAllen, TX</h1>'), 'the H1 is in the bar under the hero');
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  assert.ok(!html.includes('<h2></h2>'));
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(h2s, ['Try King Koil in McAllen', 'Save up to $300 on FLOWT and Handcrafted by King Koil mattresses', 'Two ways to sleep on King Koil', 'FLOWT by King Koil', 'Snooze Handcrafted by King Koil', 'Why Buy King Koil at Snooze Mattress in McAllen', 'King Koil in McAllen: Common Questions']);
  const h3s = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/&reg;|&trade;/g, '').replace(/\s+/g, ' ').trim());
  assert.deepEqual(h3s.slice(0, 9), ['Free airflow', 'Progressive spiral design', 'Adaptive cooling', 'FLOWT Nova HypurGel Hybrid', 'What every Snooze Handcrafted mattress shares', 'Preston', 'Paisley', 'Parker', 'Look for the Snooze Handcrafted label']);
  const ld = brandPageJsonLd(KK, LOC, faq);
  assert.deepEqual(ld.map((n) => n['@type']), ['WebPage', 'BreadcrumbList', 'FAQPage']);
  assert.deepEqual(ld[0].about, [{ '@type': 'Brand', name: 'King Koil' }, { '@id': `${SITE}/#store` }]);
  assert.equal((ld[2].mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
  assert.ok(!/"(Review|Product|Offer|AggregateRating)"/.test(JSON.stringify(ld)), 'no Review, Product or Offer schema');
});

test('King Koil content rules (KING-KOIL.md, verified, not edited): no prices or adjustable bases in the product text, "made by King Koil for Snooze Mattress"', () => {
  const text = visibleText(KK.template);
  assert.ok(!text.includes('$'), 'no prices');
  assert.ok(!/adjustable/i.test(text), 'no adjustable-base mention in the text (one image alt describes the photo: "… on an adjustable base")');
  assert.ok(text.includes('Snooze Handcrafted mattresses are made by King Koil for Snooze Mattress.'));
  assert.ok(text.includes('minimal partner disturbance') && !/zero partner disturbance/i.test(text));
  assert.ok(!/Blue Nightfall|Midnight Blue|Pacific/.test(text), 'only the models on the order form');
});

test('King Koil offers: BF26-KINGKOIL in November with the default picture (promo.webp), NY26-KINGKOIL from December 15 (example feed)', () => {
  const nov = brandOffers(KK.json, 'mcallen', feed('v2-example'), '2026-11-24').promos;
  assert.deepEqual(nov.map((b) => b.block), ['BF26-KINGKOIL']);
  const html = Promo.renderPromotionsHTML(nov, { imageBase: '/brands/king-koil/img/', images: KK.json.promo_images });
  assert.ok(html.includes('<img src="/brands/king-koil/img/promo.webp" width="986" height="804" loading="lazy" alt="King Koil FLOWT mattress">'));
  assert.ok(!html.includes('{brand}') && !html.includes('<h2></h2>'));
  assert.deepEqual(brandOffers(KK.json, 'mcallen', feed('v2-example'), '2026-12-20').promos.map((b) => b.block), ['NY26-KINGKOIL']);
});

test('Snooze-o-Pedic body: byte for byte the package preview mcallen-snooze-o-pedic.html (example feed: no offer, the four always-on tiles)', () => {
  assert.equal(lf(ourBody('snooze-o-pedic', feed('v2-example'), '2026-11-24')), previewBody(lf(fixture('snooze-o-pedic.preview.fixture.html'))));
});

test('Snooze-o-Pedic: brand.json as delivered (feed vendor "Snooze-o-Pedic"), wrapper, assets in brand.json order, the hero preloaded per breakpoint, every image present, the Sales logo', () => {
  assert.equal(SOP.json.slug, 'snooze-o-pedic');
  assert.equal(SOP.json.name, 'Snooze-o-Pedic');
  assert.equal(SOP.json.vendor, 'Snooze-o-Pedic');
  assert.equal(SOP.json.page_path, '/snooze-o-pedic');
  assert.equal(SOP.site.wrapper_class, 'sop-wrapper');
  assert.ok(SOP.template.includes('<div class="sop-wrapper snz-brand snz-brand--snooze-o-pedic">'));
  assert.deepEqual(SOP.json.styles.map((x) => assetUrl(SOP, x)), ['/brands/snooze-o-pedic/css/snooze-o-pedic.css', '/brands/shared/css/snooze-brand-local.css']);
  assert.deepEqual(SOP.json.scripts, ['{shared}js/snooze-promo.js']);
  assert.deepEqual(brandScripts(SOP), []);
  assert.deepEqual((SOP.json.preload_images || []).map((p) => [assetUrl(SOP, p.href), p.media]), [
    ['/brands/snooze-o-pedic/img/hero.webp', '(min-width: 768px)'],
    ['/brands/snooze-o-pedic/img/hero-mobile.webp', '(max-width: 767px)'],
  ]);
  assert.deepEqual(SOP.json.promo_images?.default, { file: 'promo.webp', w: 986, h: 804, alt: 'Snooze-o-Pedic Thrive mattress layers' });
  assert.equal(brandPage(SOP, LOC).url, `${SITE}/snooze-o-pedic`);
  const files = [...SOP.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(SOP.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  assert.deepEqual(files.filter((f) => /^(renew|ease|calm|balance|thrive)\.webp$/.test(f)), ['renew.webp', 'ease.webp', 'calm.webp', 'balance.webp', 'thrive.webp'], 'the five layer renders, firmest to softest');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/snooze-o-pedic/img/${f}`, import.meta.url)), f);
  assert.ok(!existsSync(new URL('../public/brands/snooze-o-pedic/js', import.meta.url)), 'no js folder');
  assert.ok(existsSync(new URL('../public/brands/logos/snooze-o-pedic.png', import.meta.url)), 'the Sales page / menu logo');
});

test('Snooze-o-Pedic jump links: the hero button and the five comfort-scale links go to #models and the model rows; the vendor scroll margins plus the site\'s scroll padding clear the 84px header', () => {
  assert.match(SOP.template, /<a href="#models" class="sop-btn sop-btn--orange">See all five mattresses<\/a>/);
  for (const id of ['renew', 'ease', 'calm', 'balance', 'thrive']) {
    assert.match(SOP.template, new RegExp(`<li><a href="#${id}">`), id);
    assert.match(SOP.template, new RegExp(`<article class="sop-row( sop-row--flip)?" id="${id}">`), id);
  }
  assert.match(SOP.template, /<section class="sop-models" id="models"/);
  const vendor = readFileSync(new URL('../public/brands/snooze-o-pedic/css/snooze-o-pedic.css', import.meta.url), 'utf8');
  assert.ok(vendor.includes('.sop-wrapper .sop-models { padding: 24px 0 64px; scroll-margin-top: 80px; }'), 'the vendor file is unchanged');
  assert.ok(/\.sop-wrapper \.sop-row \{[^}]*scroll-margin-top: 90px;/.test(vendor), 'the vendor file is unchanged');
  // html { scroll-padding-top: 96px } (80px at 1024px and below, overrides/global.css) adds to the margin: a model row
  // lands 186px (170px) from the top, #models 176px (160px), below the scrolled header (84px; 69px at 768px and below)
  const site = readFileSync(new URL('../overrides/global.css', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(site, /html \{[^}]*scroll-padding-top: 96px;[^}]*\}/);
  assert.ok(96 + 80 > 84 && 80 + 80 > 69);
  const ours = readFileSync(new URL('../components/brand-pages/snooze-o-pedic/fonts.module.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!ours.includes('scroll-margin'), 'no override');
});

test('Snooze-o-Pedic SEO (SNOOZE-O-PEDIC.md step 5): title, H1 in the bar under the hero, description, canonical, OG image, H2/H3 outline, JSON-LD; one H1', () => {
  const m = brandPageMetadata(SOP, LOC);
  assert.equal(m.title, 'Snooze-o-Pedic Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(String(m.title).length, 58);
  assert.equal(m.description, 'Try all five Snooze-o-Pedic mattresses, from Renew Extra Firm to Thrive Plush, at Snooze Mattress in McAllen. Get a free Dream Mapping fitting.');
  assert.equal(String(m.description).length, 143);
  assert.deepEqual(m.alternates, { canonical: `${SITE}/snooze-o-pedic` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/snooze-o-pedic/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(SOP.json, 'mcallen', feed('v2-example'), '2026-11-24');
  const faq = brandFaq(SOP.json, LOC, tiles);
  const html = renderBrandBody({ brand: SOP.json, template: SOP.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const bar = html.slice(html.indexOf('<div class="sop-hero__bar">'), html.indexOf('</section>'));
  assert.ok(bar.includes('<h1 class="snz-h1">Snooze-o-Pedic Mattresses in McAllen, TX</h1>'), 'the H1 is in the bar under the hero');
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  assert.ok(!html.includes('<h2></h2>'));
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(h2s, ['Try Snooze-o-Pedic in McAllen', 'Find your feel', 'What every Snooze-o-Pedic shares', 'The Snooze-o-Pedic lineup', 'Why Buy Snooze-o-Pedic at Snooze Mattress in McAllen', 'Snooze-o-Pedic in McAllen: Common Questions']);
  const h3s = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/&reg;|&trade;|&Prime;/g, '').replace(/\s+/g, ' ').trim());
  assert.deepEqual(h3s.slice(0, 9), ['HD quilt foam', 'Comfort-lock HD comfort foam', '8 coil support', 'HD base support foam', 'Snooze-o-Pedic Renew', 'Snooze-o-Pedic Ease', 'Snooze-o-Pedic Calm', 'Snooze-o-Pedic Balance', 'Snooze-o-Pedic Thrive']);
  const ld = brandPageJsonLd(SOP, LOC, faq);
  assert.deepEqual(ld.map((n) => n['@type']), ['WebPage', 'BreadcrumbList', 'FAQPage']);
  assert.deepEqual(ld[0].about, [{ '@type': 'Brand', name: 'Snooze-o-Pedic' }, { '@id': `${SITE}/#store` }]);
  assert.equal((ld[2].mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
  assert.ok(!/"(Review|Product|Offer|AggregateRating)"/.test(JSON.stringify(ld)), 'no Review, Product or Offer schema');
});

test('Snooze-o-Pedic content rules (SNOOZE-O-PEDIC.md, verified, not edited): no prices, the USA note with its qualifier, the height and illustration notes', () => {
  const text = visibleText(SOP.template);
  assert.ok(!text.includes('$'), 'no prices');
  assert.ok(text.includes('Designed &amp; built in the USA*'));
  assert.ok(text.includes('*Designed and built in the USA using domestically and globally sourced materials.'));
  assert.ok(text.includes('Overall heights are plus or minus &frac12;&Prime;. Layer images are for illustrative purposes only.'));
  assert.ok(text.includes('layer images are for illustrative purposes only'));
});

test('Snooze-o-Pedic offers: none in the example feed (empty promo slot), the four always-on tiles; the vendor spelled exactly as the feed needs it', () => {
  const { promos, tiles } = brandOffers(SOP.json, 'mcallen', feed('v2-example'), '2026-11-24');
  assert.deepEqual(promos, []);
  assert.equal(tiles.length, 4);
  assert.equal(Promo.renderPromotionsHTML(promos, { imageBase: '/brands/snooze-o-pedic/img/', images: SOP.json.promo_images }), '');
  assert.equal(SOP.json.vendor, 'Snooze-o-Pedic');
});

test('Bedgear body: byte for byte the package preview mcallen-bedgear.html (example feed, December 8: no offer, three always-on tiles)', () => {
  assert.equal(lf(ourBody('bedgear', feed('v2-example'), '2026-12-08')), previewBody(lf(fixture('bedgear.preview.fixture.html'))));
});

test('Bedgear: brand.json as delivered (feed vendor "Bedgear"), wrapper, assets in brand.json order, the hero preloaded per breakpoint, every image present, the menu logo; no js folder', () => {
  assert.equal(BG.json.slug, 'bedgear');
  assert.equal(BG.json.name, 'Bedgear');
  assert.equal(BG.json.vendor, 'Bedgear');
  assert.equal(BG.json.page_path, '/bedgear');
  assert.equal(BG.site.wrapper_class, 'bg-wrapper');
  assert.equal(BG.site.promo_slot, 'bedgear_promo');
  assert.ok(BG.template.includes('<div class="bg-wrapper snz-brand snz-brand--bedgear">'));
  assert.deepEqual(BG.json.styles.map((x) => assetUrl(BG, x)), ['/brands/bedgear/css/bedgear.css', '/brands/shared/css/snooze-brand-local.css']);
  assert.deepEqual(BG.json.scripts, ['{shared}js/snooze-promo.js']);
  assert.deepEqual(brandScripts(BG), [], 'the offers are rendered on the server');
  assert.deepEqual((BG.json.preload_images || []).map((p) => [assetUrl(BG, p.href), p.media]), [
    ['/brands/bedgear/img/hero.webp', '(min-width: 768px)'],
    ['/brands/bedgear/img/hero-mobile.webp', '(max-width: 767px)'],
  ]);
  assert.deepEqual(BG.json.promo_images?.default, { file: 'promo.webp', w: 986, h: 804, alt: 'Man resting on a Bedgear Storm Performance pillow' });
  assert.equal(brandPage(BG, LOC).url, `${SITE}/bedgear`);
  const files = [...BG.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]).concat(Object.values(BG.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  assert.equal(files.length, 12);
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/bedgear/img/${f}`, import.meta.url)), f);
  assert.ok(!existsSync(new URL('../public/brands/bedgear/js', import.meta.url)), 'no js folder');
  assert.ok(existsSync(new URL('../public/brands/logos/bedgear.png', import.meta.url)), 'the Sales page / menu logo');
});

test('Bedgear wording (BEDGEAR.md optional fields): pillow questions, the stock note, "Bedgear products" in the offer FAQs; the only "mattress" left is the store name and the PillowID answer\'s own copy', () => {
  const { tiles } = brandOffers(BG.json, 'mcallen', feed('v2-example'), '2026-12-08');
  const faq = brandFaq(BG.json, LOC, tiles);
  assert.deepEqual(faq.map((f) => [f.question, plainText(answerSegments(f))]), [
    ['Where can I buy Bedgear pillows and sheets in McAllen?', "At Snooze Mattress, 7913 N 10th St, Suite 130, McAllen, TX 78504. We're open Monday to Saturday 10 AM to 7 PM and Sunday 12 to 6 PM. Sizes and colors vary, so call (956) 586-5646 to check which Bedgear products are in stock."],
    ['Which Bedgear pillow is right for me?', "It depends on your body size and how you sleep. Bedgear's PillowID matches a pillow size, from 0.0 to 3.0, to your body type and sleep position. In store, your Sleep Coach can find your PillowID, and Dream Mapping, our pressure mapping technology, shows how you lie on your mattress so the pillow and mattress work together."],
    ['Is Dream Mapping free?', 'Yes. Dream Mapping is always free and no purchase is needed. Every guest gets the same fitting, whatever they plan to spend.'],
    ['Do you offer financing on Bedgear products?', 'Yes. Special financing is available: 0% interest for up to 60 months with no down payment, with approved credit. No credit check options are also available. See store for details.'],
    ['Can I use my HSA or FSA?', 'Snooze Mattress accepts HSA and FSA payments on eligible purchases. Eligibility depends on your plan.'],
    ['Do you serve Edinburg, Mission and Pharr?', 'Yes. Our McAllen store also serves shoppers from Edinburg, Mission and Pharr.'],
  ]);
  const words = faq.flatMap((f) => [f.question, f.answer]).join(' ').replace(/Snooze Mattress/g, '').replace('shows how you lie on your mattress so the pillow and mattress work together', '');
  assert.ok(!/mattress/i.test(words), 'no other "mattress" in the FAQ');
  const html = ourBody('bedgear', feed('v2-example'), '2026-12-08');
  assert.ok(html.includes('Visit Snooze Mattress in McAllen to try Bedgear pillows in your size'), 'try_verb');
  assert.ok(html.includes('helps you find the Bedgear pillow that fits how you sleep'), 'fit_name');
  assert.ok(html.includes('Sizes and colors vary by store. Call ahead to check which Bedgear products are in stock.'), 'availability_note');
  assert.ok(html.includes('Bedgear makes Performance® pillows, sheets and bedding in fits for every body.'), 'why_lead');
  assert.ok(!/lie down on|floor models|on display/i.test(html), 'none of the mattress wording');
});

test('hide_always_on (Bedgear: EVG-01, EVG-06): filtered before the Why Buy tiles and their FAQs, data-snz-exclude on the tiles div for the browser refresh; other brands keep every tile and no attribute', () => {
  const f = feed('v2-example');
  const bg = brandOffers(BG.json, 'mcallen', f, '2026-12-08');
  assert.deepEqual(bg.tiles.map((t) => t.id), ['EVG-07', 'CTD-06', 'EVG-05']);
  const html = ourBody('bedgear', f, '2026-12-08');
  assert.equal((html.match(/class="snz-tile"/g) || []).length, 3);
  assert.ok(html.includes(' data-snz-exclude="EVG-01,EVG-06"'));
  assert.ok(!/365|warranty/i.test(html), 'no mattress guarantee or warranty');
  // the browser fallback in snooze-promo.js reads the same list
  assert.deepEqual(Promo.selectAlwaysOn(f, { storeId: 'mcallen', exclude: ['EVG-01', 'EVG-06'] }).map((t: { id: string }) => t.id), ['EVG-07', 'CTD-06', 'EVG-05']);
  for (const key of BRAND_KEYS.filter((k) => k !== 'bedgear' && k !== 'orion-sleep-system')) {
    const { tiles } = brandOffers(BRANDS[key].json, 'mcallen', f, '2026-12-08');
    assert.equal(tiles.length, 4, key);
    assert.ok(!ourBody(key, f, '2026-12-08').includes('data-snz-exclude'), key);
  }
  // the Orion Sleep System (December 23, 2026) hides EVG-01, EVG-06, CTD-06 and EVG-05: its why-buy tiles are its own
  // (no {{WHY}} token, so no tiles div and no data-snz-exclude); the list only keeps those offers' questions out of its FAQ
  assert.deepEqual(brandOffers(OR.json, 'mcallen', f, '2026-12-23').tiles.map((t) => t.id), ['EVG-07']);
  assert.ok(!ourBody('orion-sleep-system', f, '2026-12-23').includes('data-snz-exclude'));
});

test('BrandPage defaults: without the optional fields the mattress wording and the Mattresses breadcrumb stay', () => {
  const faq = brandFaq(TP.json, LOC, brandOffers(TP.json, 'mcallen', feed('v2-example'), '2026-12-08').tiles);
  assert.ok(faq.some((x) => x.question === 'Do you offer financing on Tempur-Pedic mattresses?'), 'product_plural default');
  const html = ourBody('tempur-pedic', feed('v2-example'), '2026-12-08');
  assert.ok(html.includes('lie down on'), 'try_verb default');
  const [, crumbs] = brandPageJsonLd(TP, LOC, faq);
  assert.deepEqual((crumbs.itemListElement as { name: string }[]).map((c) => c.name), ['Home', 'Mattresses', 'Tempur-Pedic']);
  for (const key of BRAND_KEYS.filter((k) => k !== 'bedgear')) {
    const [, c] = brandPageJsonLd(BRANDS[key], LOC, []);
    assert.equal((c.itemListElement as { item: string }[])[1].item, `${SITE}/mattresses`, key);
  }
});

test('Bedgear SEO (BEDGEAR.md step 6): title 57 and description 146 characters, H1, H2/H3 outline, canonical, OG image, JSON-LD WebPage + BreadcrumbList Home › Pillows › Bedgear + FAQPage; no Review, Product or Offer', () => {
  const m = brandPageMetadata(BG, LOC);
  assert.equal(m.title, 'Bedgear Pillows & Sheets in McAllen, TX | Snooze Mattress');
  assert.equal(String(m.title).length, 57);
  assert.equal(m.description, 'Find your Bedgear Performance® pillow, sheets, mattress protector and comforter at Snooze Mattress in McAllen. Get your PillowID fitting in store.');
  assert.equal(String(m.description).length, 146);
  assert.deepEqual(m.alternates, { canonical: `${SITE}/bedgear` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/bedgear/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(BG.json, 'mcallen', feed('v2-example'), '2026-12-08');
  const faq = brandFaq(BG.json, LOC, tiles);
  const html = renderBrandBody({ brand: BG.json, template: BG.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.ok(html.includes('<h1 class="snz-h1">Bedgear Pillows, Sheets &amp; Bedding in McAllen, TX</h1>'));
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}|\{phone\}/.test(html));
  assert.ok(!html.includes('<h2></h2>'));
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(h2s, ['Try Bedgear in McAllen', 'What is Performance&reg; sleep?', 'Performance&reg; sleep essentials', 'Find your PillowID', 'Why Bedgear?', 'Why Buy Bedgear at Snooze Mattress in McAllen', 'Bedgear in McAllen: Common Questions']);
  const h3s = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((x) => x[1].replace(/<[^>]+>/g, '').replace(/&reg;/g, '').trim());
  assert.deepEqual(h3s, ['Performance pillows', 'Performance sheets', 'Performance protectors', 'Performance bedding', 'Unmatched airflow', 'Personal fit', 'Sustainability', 'Free Dream Mapping', 'Special Financing', 'HSA/FSA Accepted']);
  const ld = brandPageJsonLd(BG, LOC, faq);
  assert.deepEqual(ld.map((n) => n['@type']), ['WebPage', 'BreadcrumbList', 'FAQPage']);
  assert.deepEqual((ld[1].itemListElement as { name: string; item: string }[]).map((c) => [c.name, c.item]), [['Home', `${SITE}/`], ['Pillows', `${SITE}/pillows`], ['Bedgear', `${SITE}/bedgear`]]);
  assert.deepEqual(ld[0].about, [{ '@type': 'Brand', name: 'Bedgear' }, { '@id': `${SITE}/#store` }]);
  assert.equal((ld[2].mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
  assert.ok(!/"(Review|Product|Offer|AggregateRating)"/.test(JSON.stringify(ld)), 'no Review, Product or Offer schema');
  assert.throws(() => brandPageJsonLd({ ...BG, json: { ...BG.json, breadcrumb: { name: 'X', link: 'nope' as 'pillows' } } }, LOC, faq), /nope/);
});

test('Bedgear content rules (BEDGEAR.md, verified, not edited): no prices, the trademark line, only the four categories Snooze carries', () => {
  const text = visibleText(BG.template);
  assert.ok(!text.includes('$'), 'no prices');
  assert.ok(BG.template.includes('BEDGEAR&reg;, Performance&reg;, PillowID&reg; and related marks are trademarks of BEDGEAR, LLC.'));
  assert.deepEqual([...BG.template.matchAll(/<article class="bg-card" id="(\w+)"/g)].map((x) => x[1]), ['pillows', 'sheets', 'protectors', 'bedding']);
});

test('Bedgear font: Barlow 400–800 (latin) self-hosted with next/font/local, not preloaded, --bg-font points at it; no Google Fonts URL anywhere on the page', () => {
  const font = readFileSync(new URL('../components/brand-pages/bedgear/font.ts', import.meta.url), 'utf8');
  assert.match(font, /from 'next\/font\/local'/);
  for (const w of ['400', '500', '600', '700', '800']) {
    assert.ok(font.includes(`{ path: './fonts/barlow-latin-${w}-normal.woff2', weight: '${w}', style: 'normal' }`), w);
    assert.ok(existsSync(new URL(`../components/brand-pages/bedgear/fonts/barlow-latin-${w}-normal.woff2`, import.meta.url)), w);
  }
  assert.ok(existsSync(new URL('../components/brand-pages/bedgear/fonts/OFL.txt', import.meta.url)), 'the font licence');
  assert.match(font, /preload: false/);
  const css = readFileSync(new URL('../components/brand-pages/bedgear/fonts.module.css', import.meta.url), 'utf8');
  assert.match(css, /--bg-font: var\(--font-bedgear\), "DIN Next", "Helvetica Neue", Arial, sans-serif;/);
  const vendor = readFileSync(new URL('../public/brands/bedgear/css/bedgear.css', import.meta.url), 'utf8');
  const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [name, s] of [['font.ts', font], ['fonts.module.css', css], ['bedgear.css', vendor], ['body', ourBody('bedgear', feed('v2-example'), '2026-12-08')]]) {
    assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(code(s)), name);
  }
});

test('Bedgear jump links: the hero buttons and cards go to #essentials, #pillowid and #visit; with scroll-margin-top 0 the site\'s scroll padding lands them just under the 84px (69px) sticky header', () => {
  for (const id of ['essentials', 'pillowid', 'visit']) assert.ok(BG.template.includes(`href="#${id}"`), id);
  assert.ok(PARTIALS.visit.includes('id="visit"'), 'the shared Visit partial carries #visit');
  assert.match(BG.template, /<section class="bg-essentials" id="essentials"/);
  assert.match(BG.template, /<section class="bg-pillowid" id="pillowid"/);
  const vendor = readFileSync(new URL('../public/brands/bedgear/css/bedgear.css', import.meta.url), 'utf8');
  assert.ok(vendor.includes('scroll-margin-top: 80px; }'), 'the vendor file is unchanged');
  const ours = readFileSync(new URL('../components/brand-pages/bedgear/fonts.module.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\r\n/g, '\n');
  assert.ok(ours.includes('.fonts :global(.bg-wrapper) :global(#essentials),\n.fonts :global(.bg-wrapper) :global(#pillowid),\n.fonts :global(.bg-wrapper) :global(#visit) {\n  scroll-margin-top: 0;\n}'));
  const site = readFileSync(new URL('../overrides/global.css', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(site, /html \{[^}]*scroll-padding-top: 96px;[^}]*\}/);
  assert.match(site, /html \{ scroll-padding-top: 80px; \}/);
  assert.ok(96 > 84 && 80 > 69, 'the padding alone clears the header');
});

test('Bedgear links on /pillows and /es/pillows: one line under the pillow-match paragraph (desktop and mobile copies), in the markup and the hydration payload, to /bedgear', () => {
  for (const [file, text] of [['../app/(en)/pillows/content.ts', 'Shop Bedgear Performance® pillows →'], ['../app/es/pillows/content.ts', 'Compra almohadas Bedgear Performance® →']]) {
    const s = readFileSync(new URL(file, import.meta.url), 'utf8');
    const body: string = JSON.parse(s.match(/export const BODY_HTML = ("[\s\S]*");\s*$/)![1]);
    const pm = body.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)!;
    const line = `<p style="margin-top: 12px; font-family: Montserrat; font-weight: 600; --link-color: var(--white)"><a class="snz-brand-link" href="/bedgear">${text}</a></p>`;
    const markup = body.replace(pm[0], '');
    assert.equal(markup.split(line).length - 1, 2, `${file} markup`);
    assert.equal((markup.match(/href="\/bedgear"/g) || []).length, 2, `${file}: no other Bedgear link`);
    const nodes: unknown[] = JSON.parse(pm[1]);
    assert.equal(nodes.filter((n) => typeof n === 'string' && n.endsWith(`</span></p>${line}`)).length, 2, `${file} payload`);
  }
});

test('body: one H1, every token filled, production paths, the promo slot empty when nothing is live', () => {
  const { promos, tiles } = brandOffers(TP.json, 'mcallen', feed('sheet-current'), '2026-11-23');
  const html = renderBrandBody({ brand: TP.json, template: TP.template, partials: PARTIALS, location: LOC, promos, tiles, faq: brandFaq(TP.json, LOC, tiles) });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.ok(html.includes('<h1 class="snz-h1">Tempur-Pedic Mattresses in McAllen, TX</h1>'));
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}/.test(html));
  assert.ok(html.includes('src="/brands/tempur-pedic/img/logo.svg"'));
  assert.ok(html.includes('<p class="snz-answer">Snooze Mattress + Wellness at 7913 N 10th St in McAllen carries Tempur-Pedic mattresses, adjustable bases and pillows.</p>'));
  assert.ok(html.includes('data-snz-feed-url=""'), 'nothing fetches the feed in the browser');
  assert.match(html, /data-snz-promo-slot [^>]*><\/div>/, 'empty slot');
  assert.ok(!html.includes('class="snz-tile"'));
  assert.throws(() => renderBrandBody({ brand: TP.json, template: '{{nope}}', partials: PARTIALS, location: LOC, promos, tiles, faq: [] }), /No value for \{\{nope\}\}/);
});

test('copy and metadata: brand.json patterns with the city and state filled in, OG image og-image.jpg 1200×630', () => {
  assert.equal(brandText(TP.json.title, LOC), 'Tempur-Pedic Mattresses in McAllen, TX | Snooze Mattress');
  const m = brandPageMetadata(TP, LOC);
  assert.equal(m.title, 'Tempur-Pedic Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(m.description, 'Try Tempur-Pedic Adapt, Breeze and smart adjustable bases at Snooze Mattress in McAllen. Get a free Dream Mapping fitting to find the right fit for your body.');
  assert.deepEqual(m.alternates, { canonical: `${SITE}/tempur-pedic` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/tempur-pedic/img/og-image.jpg`, width: 1200, height: 630 }]);
});

test('answerSegments: each link takes the first occurrence of its text after the previous link', () => {
  const towns = brandFaq(TP.json, LOC, []).at(-1)!;
  assert.deepEqual(answerSegments(towns), [
    'Yes. Our McAllen store also serves shoppers from ',
    { text: 'Edinburg', href: '/mattress-store-edinburg' }, ', ',
    { text: 'Mission', href: '/mattress-store-mission' }, ' and ',
    { text: 'Pharr', href: '/mattress-store-pharr' }, '.',
  ]);
  assert.equal(plainText(answerSegments(towns)), towns.answer);
  assert.deepEqual(answerSegments({ question: 'q', answer: 'plain' }), ['plain']);
  assert.throws(() => answerSegments({ question: 'q', answer: 'abc', links: [{ text: 'x', href: '/' }] }), /not in the answer/);
  assert.equal(listAnd(['A']), 'A'); assert.equal(listAnd(['A', 'B']), 'A and B'); assert.equal(listAnd(['A', 'B', 'C']), 'A, B and C');
});

test('structured data: WebPage, BreadcrumbList and FAQPage; the FAQPage text is the visible answer text', () => {
  const faq = brandFaq(TP.json, LOC, []);
  const [webPage, crumbs, faqPage] = brandPageJsonLd(TP, LOC, faq);
  assert.equal(webPage['@id'], `${SITE}/tempur-pedic#webpage`);
  assert.equal(webPage.name, 'Tempur-Pedic Mattresses in McAllen, TX | Snooze Mattress');
  assert.deepEqual(webPage.isPartOf, { '@id': `${SITE}/#website` });
  assert.deepEqual(webPage.publisher, { '@id': `${SITE}/#organization` });
  assert.deepEqual(webPage.about, [{ '@type': 'Brand', name: 'Tempur-Pedic' }, { '@id': `${SITE}/#store` }]);
  assert.deepEqual((crumbs.itemListElement as { item: string }[]).map((c) => c.item), [`${SITE}/`, `${SITE}/mattresses`, `${SITE}/tempur-pedic`]);
  assert.deepEqual((faqPage.mainEntity as { name: string; acceptedAnswer: { text: string } }[]).map((q) => [q.name, q.acceptedAnswer.text]), faq.map((f) => [f.question, f.answer]));
  assert.ok(!JSON.stringify([webPage, crumbs, faqPage]).includes('Review'), 'no Review / AggregateRating');
});

test('location config (lib/location.ts BRAND_PAGE_LOCATION): the handoff fields, equal to the package v4 mcallen.json', () => {
  // config/locations/mcallen.json of the package (v4), field for field; the repo values are derived from LOCATION
  const pkg = {
    store_id: 'mcallen', city: 'McAllen', state: 'TX', site_url: 'https://mcallen.snoozemattresscompany.com', site_name: 'Snooze Mattress + Wellness McAllen',
    address_line1: '7913 N 10th St, Suite 130', address_line2: 'McAllen, TX 78504', hours_lines: ['Mon–Sat 10 AM–7 PM', 'Sun 12–6 PM'],
    hours_sentence: 'Monday to Saturday 10 AM to 7 PM and Sunday 12 to 6 PM', phone_display: '(956) 586-5646', phone_e164: '+19565865646',
    maps_url: 'https://www.google.com/maps/place/?q=place_id:ChIJBYBxOXChZYYR48f71GAS7YY',
    nearby: [{ name: 'Edinburg', path: '/mattress-store-edinburg' }, { name: 'Mission', path: '/mattress-store-mission' }, { name: 'Pharr', path: '/mattress-store-pharr' }],
    links: { home: '/', mattresses: '/mattresses', booking: '/booking', dream_mapping: '/dream-mapping', memory_foam: '/memory-foam-mattresses', cooling: '/cooling-mattresses', bases: '/adjustable-mattress-bases', pillows: '/pillows', contact: '/contact-us', financing: '/mattress-financing', clearance: '/clearance' },
    address_short: '7913 N 10th St', timezone: 'America/Chicago', sales_path: '/mattress-sales',
    local_intro: "Snooze Mattress on North 10th Street serves the Rio Grande Valley, including Edinburg, Mission, Pharr and Weslaco. Hot Valley nights make the right fit and cooling matter, so start with free Dream Mapping and let a Sleep Coach match you to this month's best deal.",
  };
  for (const [k, v] of Object.entries(pkg)) assert.deepEqual((BRAND_PAGE_LOCATION as Record<string, unknown>)[k], v, k);
  const tp = BRAND_PAGE_LOCATION.brand_pages['tempur-pedic'];
  assert.equal(tp.page_path, '/tempur-pedic'); assert.equal(tp.asset_base, '/brands/tempur-pedic/');
  assert.equal(BRAND_PAGE_LOCATION.business_name, 'Snooze Mattress + Wellness');
  // derived from the site's own data, so the page cannot disagree with the header, footer and structured data
  assert.equal(BRAND_PAGE_LOCATION.phone_display, LOCATION.phone);
  assert.equal(`tel:${BRAND_PAGE_LOCATION.phone_e164}`, LOCATION.phoneHref);
  assert.equal(BRAND_PAGE_LOCATION.maps_url, LOCATION.mapLink);
});

test('store_id is in the feed: the Offer Calendar Stores list (fixtures) has "mcallen" carrying Tempur-Pedic', () => {
  for (const name of ['sheet-current', 'sheet-approved']) {
    const f = feed(name);
    assert.ok(f.stores[BRAND_PAGE_LOCATION.store_id], name);
    assert.ok(f.stores[BRAND_PAGE_LOCATION.store_id].brands.includes(TP.json.vendor), name);
    assert.equal(f.stores[BRAND_PAGE_LOCATION.store_id].city, BRAND_PAGE_LOCATION.city, name);
  }
});

test('hoursSentence: AM/PM once when both times share it, minutes only when not :00', () => {
  assert.equal(hoursSentence(LOCATION.openingHours), 'Monday to Saturday 10 AM to 7 PM and Sunday 12 to 6 PM');
  assert.equal(hoursSentence([{ days: ['Monday'], opens: '09:30', closes: '11:00' }, { days: ['Friday', 'Saturday'], opens: '12:00', closes: '00:00' }]), 'Monday 9:30 to 11 AM and Friday to Saturday 12 PM to 12 AM');
});

test('local FAQ: the package questions and answers word for word, with their links; store questions (extra_faq) last', () => {
  const faq = brandFaq(TP.json, LOC, []);
  assert.deepEqual(faq.map((f) => [f.question, plainText(answerSegments(f))]), [
    ['Where can I try a Tempur-Pedic mattress in McAllen?', "At Snooze Mattress, 7913 N 10th St, Suite 130, McAllen, TX 78504. We're open Monday to Saturday 10 AM to 7 PM and Sunday 12 to 6 PM. Floor models vary, so call (956) 586-5646 to check which Tempur-Pedic models are on display."],
    ['Which Tempur-Pedic mattress is right for me?', 'It depends on your body and how you sleep. Dream Mapping, our pressure mapping technology, shows where your body needs support. Then your Sleep Coach helps you compare models, like the Breeze collection if you sleep hot or the Adapt collection for pressure relief.'],
    ['Is Dream Mapping free?', 'Yes. Dream Mapping is always free and no purchase is needed. Every guest gets the same fitting, whatever they plan to spend.'],
    ['Do you serve Edinburg, Mission and Pharr?', 'Yes. Our McAllen store also serves shoppers from Edinburg, Mission and Pharr.'],
  ]);
  assert.deepEqual(faq.flatMap((f) => answerSegments(f).filter((x) => typeof x !== 'string')), [
    { text: '(956) 586-5646', href: 'tel:+19565865646' },
    { text: 'Dream Mapping', href: '/dream-mapping' },
    { text: 'Edinburg', href: '/mattress-store-edinburg' },
    { text: 'Mission', href: '/mattress-store-mission' },
    { text: 'Pharr', href: '/mattress-store-pharr' },
  ]);
  const extra = { question: 'Q?', answer: 'A.' };
  const withExtra = brandFaq(TP.json, { ...LOC, brand_pages: { 'tempur-pedic': { page_path: '/tempur-pedic', asset_base: '/brands/tempur-pedic/', extra_faq: [extra] } } }, []);
  assert.deepEqual(withExtra.at(-1), extra);
});

test('every brand key has a page at /<key> in the location config (the language switch and GA4 rely on it)', async () => {
  const { BRAND_PAGE_PATHS, LIVE_BRANDS } = await import('../lib/brand-pages/brand-list.ts');
  for (const b of LIVE_BRANDS) assert.equal(BRAND_PAGE_LOCATION.brand_pages[b.key]?.page_path, b.path, b.key);
  assert.deepEqual(BRAND_PAGE_PATHS, ['/tempur-pedic', '/beautyrest', '/serta', '/sealy', '/stearns-foster', '/copper-by-spring-air', '/king-koil', '/snooze-o-pedic', '/bedgear', '/helix', '/orion-sleep-system']);
});

test('llms.txt: the hand-written guide plus a "Brand pages" section from the registry; nothing cut off', async () => {
  const { buildLlmsTxt, llmsBrandPagesSection } = await import('../lib/brand-pages/llms.ts');
  const base = readFileSync(new URL('../lib/llms.txt', import.meta.url), 'utf8');
  const out = buildLlmsTxt(base, LOC);
  const section = '## Brand pages\n- [Tempur-Pedic at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/tempur-pedic)\n- [Beautyrest at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/beautyrest)\n- [Serta at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/serta)\n- [Sealy at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/sealy)\n- [Stearns & Foster at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/stearns-foster)\n- [Copper by Spring Air at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/copper-by-spring-air)\n- [King Koil at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/king-koil)\n- [Snooze-o-Pedic at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/snooze-o-pedic)\n- [Bedgear at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/bedgear)\n- [Helix at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/helix)\n- [Orion Sleep System at Snooze Mattress + Wellness McAllen](https://mcallen.snoozemattresscompany.com/orion-sleep-system)';
  assert.equal(llmsBrandPagesSection(LOC), section);
  assert.ok(out.includes(`\n\n${section}\n\n## Financing and offers\n`));
  assert.ok(!out.includes('{{'));
  // every line of the hand-written file is still there, in order, and the file ends with its last section intact
  const kept = base.replace(/\r\n/g, '\n').split('\n').filter((l) => l !== '{{BRAND_PAGES}}');
  const lines = out.split('\n'); let i = 0; for (const l of lines) if (i < kept.length && l === kept[i]) i++;
  assert.equal(i, kept.length);
  assert.ok(out.endsWith('- [Terms and conditions](https://mcallen.snoozemattresscompany.com/terms-conditions-page)\n'));
  // a store with no brand page: no section, no stray blank lines
  const none = buildLlmsTxt(base, { ...LOC, brand_pages: {} });
  assert.ok(!none.includes('Brand pages') && !none.includes('\n\n\n'));
});

test('brand list (lib/brand-pages/brand-list.ts): name, path, order, live; only live brands are linked, in order', async () => {
  const { BRAND_LIST, LIVE_BRANDS, ALL_BRAND_PATHS } = await import('../lib/brand-pages/brand-list.ts');
  assert.deepEqual(BRAND_LIST.map((b) => [b.name, b.path, b.order, b.live]), [['Tempur-Pedic', '/tempur-pedic', 1, true], ['Beautyrest', '/beautyrest', 2, true], ['Serta', '/serta', 3, true], ['Sealy', '/sealy', 4, true], ['Stearns & Foster', '/stearns-foster', 5, true], ['Copper by Spring Air', '/copper-by-spring-air', 6, true], ['King Koil', '/king-koil', 7, true], ['Snooze-o-Pedic', '/snooze-o-pedic', 8, true], ['Bedgear', '/bedgear', 9, true], ['Helix', '/helix', 10, true], ['Orion Sleep System', '/orion-sleep-system', 11, true]]);
  assert.deepEqual(LIVE_BRANDS.map((b) => b.name), ['Tempur-Pedic', 'Beautyrest', 'Serta', 'Sealy', 'Stearns & Foster', 'Copper by Spring Air', 'King Koil', 'Snooze-o-Pedic', 'Bedgear', 'Helix', 'Orion Sleep System']);
  // every live brand is built: a brand.json with the same name and path, and a store entry at its path
  for (const b of LIVE_BRANDS) {
    assert.ok(BRANDS[b.key], b.key);
    assert.equal(BRANDS[b.key].json.name, b.name);
    assert.equal(BRANDS[b.key].json.page_path, b.path);
    assert.equal(BRAND_PAGE_LOCATION.brand_pages[b.key]?.page_path, b.path);
  }
  assert.deepEqual(new Set(BRAND_LIST.map((b) => b.order)).size, BRAND_LIST.length, 'orders are unique');
  assert.deepEqual(ALL_BRAND_PATHS, ['/tempur-pedic', '/beautyrest', '/serta', '/sealy', '/stearns-foster', '/copper-by-spring-air', '/king-koil', '/snooze-o-pedic', '/bedgear', '/helix', '/orion-sleep-system']);
});

/* ---- Helix (Helix brief, December 21, 2026; HELIX.md) ---- */

test('Helix body: byte for byte the package preview mcallen-helix.html (example feed, December 16: the 20% Holiday & Year-End offer, four always-on tiles), plus the promo photo the preview lacks', () => {
  // The delivered preview was built with an older snooze-promo.js: it shows no photo for a block with no image key. The
  // fix of 2026-11-23 (shared/js/snooze-promo.js, the copy this site runs) falls back to the brand's "default" promo
  // image, which HELIX.md names for the promo block (model-midnight-luxe.webp). Everything else is identical.
  const photo = '<img src="brands/helix/img/model-midnight-luxe.webp" width="440" height="270" loading="lazy" alt="Helix Midnight Luxe mattress on a wood bed frame">';
  const ours = lf(ourBody('helix', feed('v2-example'), '2026-12-16'));
  assert.equal(ours.split(photo).length, 2, 'the promo photo, once');
  assert.equal(ours.replace(photo, ''), previewBody(lf(fixture('helix.preview.fixture.html'))));
});

test('Helix: brand.json as delivered (feed vendor "Helix", no optional wording fields), wrapper, assets in brand.json order, the hero preloaded per breakpoint, every image present, the menu logo; no js folder', () => {
  assert.equal(HX.json.slug, 'helix');
  assert.equal(HX.json.name, 'Helix');
  assert.equal(HX.json.vendor, 'Helix');
  assert.equal(HX.json.page_path, '/helix');
  for (const k of ['faq_where_q', 'faq_right_q', 'availability_faq', 'availability_note', 'try_verb', 'fit_name', 'why_lead', 'breadcrumb', 'product_plural', 'hide_always_on']) assert.ok(!(k in HX.json), `${k}: a mattress brand keeps the default wording`);
  assert.equal(HX.site.wrapper_class, 'helix-wrapper');
  assert.equal(HX.site.promo_slot, 'helix_promo');
  assert.ok(HX.template.includes('<div class="helix-wrapper snz-brand snz-brand--helix">'));
  assert.deepEqual(HX.json.styles.map((x) => assetUrl(HX, x)), ['/brands/helix/css/helix.css', '/brands/shared/css/snooze-brand-local.css']);
  assert.deepEqual(HX.json.scripts, ['{shared}js/snooze-promo.js']);
  assert.deepEqual(brandScripts(HX), [], 'the offers are rendered on the server');
  assert.deepEqual((HX.json.preload_images || []).map((p) => [assetUrl(HX, p.href), p.media]), [
    ['/brands/helix/img/hero.webp', '(min-width: 768px)'],
    ['/brands/helix/img/hero-mobile.webp', '(max-width: 767px)'],
  ]);
  assert.deepEqual(HX.json.promo_images?.default, { file: 'model-midnight-luxe.webp', w: 440, h: 270, alt: 'Helix Midnight Luxe mattress on a wood bed frame' });
  assert.equal(brandPage(HX, LOC).url, `${SITE}/helix`);
  const files = [...new Set([...HX.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]))].concat(Object.values(HX.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  assert.equal(files.length, 18, 'sixteen pictures in the template, the promo photo (one of them) and og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/helix/img/${f}`, import.meta.url)), f);
  assert.ok(!existsSync(new URL('../public/brands/helix/js', import.meta.url)), 'no js folder');
  assert.ok(existsSync(new URL('../public/brands/logos/helix.svg', import.meta.url)), 'the Sales page / menu logo');
  // every <img> carries width and height (CLS)
  for (const img of HX.template.match(/<img [^>]*>/g) || []) assert.ok(/ width="\d+"/.test(img) && / height="\d+"/.test(img), img.slice(0, 80));
});

test('Helix offers: the Holiday & Year-End blocks from the feed (20% through December 23, 25% from December 24), the four always-on tiles, the 365-Night Sleep Guarantee among them; no exclusions', () => {
  const f = feed('v2-example');
  const dec16 = brandOffers(HX.json, 'mcallen', f, '2026-12-16');
  assert.deepEqual(dec16.promos.map((p) => [p.block, p.headline]), [['NY26-HELIX-39', '20% off all Helix mattresses']]);
  const dec24 = brandOffers(HX.json, 'mcallen', f, '2026-12-24');
  assert.deepEqual(dec24.promos.map((p) => [p.block, p.headline]), [['NY26-HELIX-40', '25% off all Helix mattresses']]);
  assert.equal(dec16.tiles.length, 4);
  const html = ourBody('helix', f, '2026-12-16');
  assert.equal((html.match(/class="snz-tile"/g) || []).length, 4);
  assert.ok(html.includes('365-Night Sleep Guarantee'));
  assert.ok(!html.includes('data-snz-exclude'));
  assert.ok(html.includes('<img src="brands/helix/img/model-midnight-luxe.webp"'), 'the promo photo');
});

test('Helix SEO (HELIX.md step 6): title 49 and description 151 characters, H1, H2/H3 outline, canonical, OG image, JSON-LD WebPage + BreadcrumbList Home › Mattresses › Helix + FAQPage; no Review, Product or Offer', () => {
  const m = brandPageMetadata(HX, LOC);
  assert.equal(m.title, 'Helix Mattresses in McAllen, TX | Snooze Mattress');
  assert.equal(String(m.title).length, 49);
  assert.equal(m.description, 'Try the Helix Midnight Luxe, Twilight Luxe and Midnight Elite hybrid mattresses at Snooze Mattress in McAllen. Start with a free Dream Mapping fitting.');
  assert.equal(String(m.description).length, 151);
  assert.deepEqual(m.alternates, { canonical: `${SITE}/helix` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/helix/img/og-image.jpg`, width: 1200, height: 630 }]);
  const { promos, tiles } = brandOffers(HX.json, 'mcallen', feed('v2-example'), '2026-12-16');
  const faq = brandFaq(HX.json, LOC, tiles);
  const html = renderBrandBody({ brand: HX.json, template: HX.template, partials: PARTIALS, location: LOC, promos, tiles, faq });
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.ok(html.includes('<h1 class="snz-h1">Helix Mattresses in McAllen, TX</h1>'));
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}|\{phone\}/.test(html));
  assert.ok(!html.includes('<h2></h2>'));
  const strip = (s: string) => s.replace(/<[^>]+>/g, '').trim();
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => strip(x[1]));
  assert.deepEqual(h2s, ['Try Helix in McAllen', '20% off all Helix mattresses', 'Our Best Selling Mattress Models', 'Proven Better Sleep', 'GlacioTex Cooling Technology', 'Premium Quality In Every Detail', 'Backed By Sleep Professionals', 'Rigorously Tested. Certified Clean.', 'Crafted by Helix', 'Why Buy Helix at Snooze Mattress in McAllen', 'Helix in McAllen: Common Questions']);
  const h3s = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((x) => strip(x[1]));
  assert.deepEqual(h3s, ['Helix Midnight Luxe', 'Helix Twilight Luxe', 'Helix Midnight Elite', 'Improved Sleep Quality', 'Overall Sleep', 'Deep Sleep', 'Zoned Lumbar Support', 'Quilted Pillow Top', 'Steel Microcoils', 'GREENGUARD Gold', 'CertiPUR-US', 'American Chiropractic Association', 'Free Dream Mapping', '365-Night Sleep Guarantee', 'Special Financing', 'HSA/FSA Accepted']);
  const ld = brandPageJsonLd(HX, LOC, faq);
  assert.deepEqual(ld.map((n) => n['@type']), ['WebPage', 'BreadcrumbList', 'FAQPage']);
  assert.deepEqual((ld[1].itemListElement as { name: string; item: string }[]).map((c) => [c.name, c.item]), [['Home', `${SITE}/`], ['Mattresses', `${SITE}/mattresses`], ['Helix', `${SITE}/helix`]]);
  assert.deepEqual(ld[0].about, [{ '@type': 'Brand', name: 'Helix' }, { '@id': `${SITE}/#store` }]);
  assert.equal((ld[2].mainEntity as unknown[]).length, (html.match(/<details/g) || []).length, 'FAQPage = the visible FAQ');
  assert.ok(!/"(Review|Product|Offer|AggregateRating)"/.test(JSON.stringify(ld)), 'no Review, Product or Offer schema (the doctor quotes are endorsements)');
  assert.ok(!/itemprop|itemtype|vocab=/.test(HX.template), 'no microdata in the template');
});

test('Helix content rules (HELIX.md, verified, not edited): only the three models Snooze carries, no prices, the compensation note, the sleep-study source line and the disclaimer block', () => {
  const text = visibleText(HX.template);
  assert.ok(!text.includes('$'), 'no prices');
  assert.deepEqual([...HX.template.matchAll(/<article class="hx-card"[\s\S]*?<h3[^>]*>(.*?)<\/h3>/g)].map((x) => x[1]), ['Helix Midnight Luxe', 'Helix Twilight Luxe', 'Helix Midnight Elite']);
  assert.ok(!/Dusk|Dawn|Moonlight|Sunset|Plus\b|Kids/.test(text), 'no other Helix model');
  assert.ok(HX.template.includes('<p class="hx-pros__note">Please note: Endorsers were compensated by Helix for their time and endorsement.</p>'));
  assert.ok(HX.template.includes('<p class="hx-note">Source: Helix sleep study with Wesper. Individual results vary.</p>'));
  assert.match(HX.template, /<section class="hx-disclaimers">[\s\S]*Helix, GlacioTex, ErgoAlign and related marks are trademarks of Helix Sleep\.[\s\S]*Endorsers were compensated by Helix[\s\S]*See store for details\.[\s\S]*<\/section>/);
  // the kit\'s video section has no video file: the still as "Crafted by Helix"
  assert.ok(HX.template.includes('<h2 id="hx-fac-h">Crafted by Helix</h2>') && !HX.template.includes('<video'));
});

test('Helix fonts: Nunito Sans 400/600/700/800 and Libre Baskerville italic 400 (latin) self-hosted with next/font/local, not preloaded, --hx-sans and --hx-serif point at them; no Google Fonts URL anywhere on the page', () => {
  const font = readFileSync(new URL('../components/brand-pages/helix/font.ts', import.meta.url), 'utf8');
  assert.match(font, /from \'next\/font\/local\'/);
  for (const w of ['400', '600', '700', '800']) {
    assert.ok(font.includes(`{ path: \'./fonts/nunito-sans-latin-${w}-normal.woff2\', weight: \'${w}\', style: \'normal\' }`), w);
    assert.ok(existsSync(new URL(`../components/brand-pages/helix/fonts/nunito-sans-latin-${w}-normal.woff2`, import.meta.url)), w);
  }
  assert.ok(font.includes("{ path: \'./fonts/libre-baskerville-latin-400-italic.woff2\', weight: \'400\', style: \'italic\' }"));
  assert.ok(existsSync(new URL('../components/brand-pages/helix/fonts/libre-baskerville-latin-400-italic.woff2', import.meta.url)));
  for (const l of ['OFL-nunito-sans.txt', 'OFL-libre-baskerville.txt']) assert.ok(existsSync(new URL(`../components/brand-pages/helix/fonts/${l}`, import.meta.url)), l);
  assert.equal((font.match(/preload: false/g) || []).length, 2);
  const css = readFileSync(new URL('../components/brand-pages/helix/fonts.module.css', import.meta.url), 'utf8');
  assert.match(css, /--hx-sans: var\(--font-helix-sans\), "Helvetica Neue", Arial, sans-serif;/);
  assert.match(css, /--hx-serif: var\(--font-helix-serif\), Georgia, "Times New Roman", serif;/);
  const vendor = readFileSync(new URL('../public/brands/helix/css/helix.css', import.meta.url), 'utf8');
  assert.ok(vendor.includes('--hx-sans: "Nunito Sans", "Helvetica Neue", Arial, sans-serif;') && vendor.includes('--hx-serif: "Libre Baskerville", Georgia, "Times New Roman", serif;'), 'the vendor file is unchanged');
  assert.ok(vendor.includes('url("../img/cooling-fabric.webp")'), 'the background URL stays relative: the stylesheet is served from /brands/helix/css/');
  const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [name, s] of [['font.ts', font], ['fonts.module.css', css], ['helix.css', vendor], ['body', ourBody('helix', feed('v2-example'), '2026-12-16')]]) {
    assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(code(s)), name);
  }
});

test('Helix jump links: the hero buttons and the model cards go to #models and #visit; with scroll-margin-top 0 the site\'s scroll padding lands them just under the 84px (69px) sticky header', () => {
  for (const id of ['models', 'visit']) assert.ok(HX.template.includes(`href="#${id}"`), id);
  assert.equal((HX.template.match(/href="#visit"/g) || []).length, 4, 'the hero ghost button and the three cards');
  assert.ok(PARTIALS.visit.includes('id="visit"'), 'the shared Visit partial carries #visit');
  assert.match(HX.template, /<section class="hx-band hx-models" id="models"/);
  const vendor = readFileSync(new URL('../public/brands/helix/css/helix.css', import.meta.url), 'utf8');
  assert.ok(vendor.includes('.helix-wrapper #models, .helix-wrapper #visit { scroll-margin-top: 90px; }'), 'the vendor file is unchanged');
  const ours = readFileSync(new URL('../components/brand-pages/helix/fonts.module.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\r\n/g, '\n');
  assert.ok(ours.includes('.fonts :global(.helix-wrapper) :global(#models),\n.fonts :global(.helix-wrapper) :global(#visit) {\n  scroll-margin-top: 0;\n}'));
});

test('Helix on /mattresses and the home marquee: the heading links (desktop + mobile) and the four marquee logos go to /helix, in the markup and the hydration payload', () => {
  const page = (f: string) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').match(/export const BODY_HTML = ("[\s\S]*");\s*$/)![1]) as string;
  const m = page('app/(en)/mattresses/content.ts');
  assert.equal((m.match(/<a class="snz-brand-link" href="\/helix">Helix® Mattresses<\/a>/g) || []).length, 2, 'desktop + mobile heading');
  assert.ok(!m.includes('href="https://helixsleep.com/"'), 'no heading still links the vendor site');
  assert.ok((m.match(/href=\\"\/helix\\"/g) || []).length >= 1, 'in the payload');
  const h = page('app/(en)/content.ts');
  assert.equal((h.match(/<a class="snz-logo-marquee__link" href="\/helix"[^>]*><img [^>]*alt="Helix logo"/g) || []).length, 4, 'both marquees, both sets');
  const es = page('app/es/mattresses/content.ts');
  assert.ok(!es.includes('href="/helix"'), 'the Spanish page keeps its vendor link');
});

test('Helix "Proven Better Sleep" motion: the counts end on the template\'s exact texts, the arcs on their delivered dash values; opacity/transform/dash only, reduced motion respected, template untouched', async () => {
  const { parseStat, statAt, dashValue, easeOut } = await import('../components/brand-pages/helix/motion-text.ts');
  const texts = [...HX.template.matchAll(/<span class="hx-gauge__num">([^<]*)<\/span>|<div class="hx-ring">.*?<span>([^<]*)<\/span>/g)].map((m) => m[1] ?? m[2]);
  assert.deepEqual(texts, ['82%', '+39', '+25']);
  for (const t of texts) { const s = parseStat(t)!; assert.ok(s, t); assert.equal(statAt(s, 1), t); assert.equal(statAt(s, 0), t.replace(/\d+/, '0')); assert.equal(statAt(s, 0.5), t.replace(/\d+/, String(Math.round(s.value / 2)))); }
  assert.equal(parseStat('Improved Sleep Quality'), null);
  assert.deepEqual([...HX.template.matchAll(/stroke-dasharray="([^"]+)"/g)].map((m) => dashValue(m[1])), [82, 65, 42]);
  assert.equal((HX.template.match(/pathLength="100"[^>]*stroke-dasharray="/g) || []).length, 3, 'every filled arc has pathLength 100 (the offset runs in the same units)');
  assert.equal(easeOut(0), 0); assert.equal(easeOut(1), 1); assert.ok(easeOut(0.5) > 0.5);
  const src = readFileSync(new URL('../components/brand-pages/helix/Motion.tsx', import.meta.url), 'utf8');
  assert.match(src, /^'use client';/);
  assert.match(src, /prefers-reduced-motion: reduce/);
  assert.match(src, /IntersectionObserver/);
  assert.match(src, /n\.el\.textContent = n\.text/, 'the original text comes back');
  assert.doesNotMatch(src.replace(/\/\*[\s\S]*?\*\//g, ''), /\b(width|height|margin|padding|top|left)\s*[:=]/, 'nothing that moves the layout');
  const parts = readFileSync(new URL('../components/brand-pages/helix/index.tsx', import.meta.url), 'utf8');
  assert.match(parts, /Scripts: \(\{ brand \}\) => <HelixMotion wrapperClass=\{brand\.site\.wrapper_class\} \/>/);
  // the delivered files stay as delivered
  assert.equal(createHash('sha1').update(lf(HX.template)).digest('hex'), createHash('sha1').update(lf(readFileSync('D:/Snooze Site/Brand-Pages/Helix/package/snooze-local-pages/brands/helix/template.html', 'utf8'))).digest('hex'));
});

/* ---- Orion Sleep System (Orion brief, December 23, 2026; ORION.md) ---- */

const ORION_PKG = 'D:/Snooze Site/Brand-Pages/Orion/package/snooze-local-pages/';
const sha = (s: string) => createHash('sha1').update(lf(s)).digest('hex');

test('Orion body: byte for byte the package preview mcallen-orion-sleep-system.html (example feed, December 23: no Orion offer, Orion\'s own visit and why-buy sections, seven questions)', () => {
  assert.equal(lf(ourBody('orion-sleep-system', feed('v2-example'), '2026-12-23')), previewBody(lf(fixture('orion-sleep-system.preview.fixture.html'))));
});

test('Orion: brand.json as delivered (vendor "Orion", only_stores = the seven, extra_faq 3, hide_always_on 4, no breadcrumb), wrapper, assets, the hero preloaded, every image present, the video file, the menu logo; template, CSS and script unchanged', () => {
  assert.equal(OR.json.slug, 'orion-sleep-system');
  assert.equal(OR.json.name, 'Orion Sleep System');
  assert.equal(OR.json.vendor, 'Orion');
  assert.equal(OR.json.page_path, '/orion-sleep-system');
  assert.deepEqual(OR.json.only_stores, ['mcallen', 'rockwall', 'san-antonio', 'albuquerque', 'chesterfield', 'indianapolis', 'troy']);
  assert.equal(OR.json.extra_faq?.length, 3);
  assert.deepEqual(OR.json.hide_always_on, ['EVG-01', 'EVG-06', 'CTD-06', 'EVG-05']);
  assert.ok(!('breadcrumb' in OR.json), 'sits with the other brands under Mattresses');
  assert.equal(OR.site.wrapper_class, 'orion-wrapper');
  assert.equal(OR.site.promo_slot, 'orion_promo');
  assert.ok(OR.template.includes('<div class="orion-wrapper snz-brand snz-brand--orion-sleep-system">'));
  assert.deepEqual(OR.json.styles.map((x) => assetUrl(OR, x)), ['/brands/orion-sleep-system/css/orion.css', '/brands/shared/css/snooze-brand-local.css']);
  assert.deepEqual(OR.json.scripts, ['{brand}js/orion.js', '{shared}js/snooze-promo.js']);
  assert.deepEqual(brandScripts(OR), [{ src: '/brands/orion-sleep-system/js/orion.js', once: true }], 'orion.js as delivered, once per document; never snooze-promo.js');
  assert.deepEqual((OR.json.preload_images || []).map((p) => [assetUrl(OR, p.href), p.media]), [['/brands/orion-sleep-system/img/hero.webp', '(min-width: 1px)']]);
  assert.deepEqual(OR.json.promo_images?.default, { file: 'promo.webp', w: 1200, h: 800, alt: 'The Orion Control Tower beside a bed in a warm, wood-panelled bedroom' });
  assert.equal(brandPage(OR, LOC).url, `${SITE}/orion-sleep-system`);
  const files = [...new Set([...OR.template.matchAll(/\{\{brand_base\}\}img\/([\w.-]+)/g)].map((m) => m[1]))].concat(Object.values(OR.json.promo_images || {}).map((i) => i.file), 'og-image.jpg');
  assert.equal(files.length, 14, 'eleven pictures + two SVGs in the template, the promo photo and og-image.jpg');
  for (const f of files) assert.ok(existsSync(new URL(`../public/brands/orion-sleep-system/img/${f}`, import.meta.url)), f);
  assert.ok(OR.template.includes('data-or-video="{{brand_base}}video/orion-overview.mp4"'));
  assert.ok(existsSync(new URL('../public/brands/orion-sleep-system/video/orion-overview.mp4', import.meta.url)), 'the compressed video (never live without it)');
  assert.ok(existsSync(new URL('../public/brands/logos/orion.svg', import.meta.url)), 'the Sales page / menu / carousel logo');
  for (const img of OR.template.match(/<img [^>]*>/g) || []) assert.ok(/ width="\d+"/.test(img) && / height="\d+"/.test(img), img.slice(0, 80));
  for (const [ours, theirs] of [['lib/brand-pages/brands/orion-sleep-system/template.html', 'brands/orion-sleep-system/template.html'], ['lib/brand-pages/brands/orion-sleep-system/brand.json', 'brands/orion-sleep-system/brand.json'], ['public/brands/orion-sleep-system/css/orion.css', 'brands/orion-sleep-system/css/orion.css'], ['public/brands/orion-sleep-system/js/orion.js', 'brands/orion-sleep-system/js/orion.js']]) {
    assert.equal(sha(readFileSync(new URL(`../${ours}`, import.meta.url), 'utf8')), sha(readFileSync(ORION_PKG + theirs, 'utf8')), ours);
  }
});

test('only_stores (shared change): McAllen sells the brand; a store not listed does not; every brand without the list is sold everywhere; the brand list, the route paths and the brand.json copy agree', async () => {
  const { BRAND_LIST, LIVE_BRANDS, BRAND_PAGE_PATHS, ALL_BRAND_PATHS, brandSoldAt, brandSoldHere } = await import('../lib/brand-pages/brand-list.ts');
  assert.equal(BRAND_PAGE_LOCATION.store_id, 'mcallen');
  assert.equal(brandSoldHere('orion-sleep-system'), true);
  const entry = BRAND_LIST.find((b) => b.key === 'orion-sleep-system')!;
  assert.deepEqual([...('only_stores' in entry ? entry.only_stores : [])], OR.json.only_stores, 'the brand list copies brand.json');
  for (const s of ['mcallen', 'rockwall', 'san-antonio', 'albuquerque', 'chesterfield', 'indianapolis', 'troy']) assert.equal(brandSoldAt(OR.json.only_stores, s), true, s);
  for (const s of ['test-store', 'brownsville', 'castle-rock', '']) assert.equal(brandSoldAt(OR.json.only_stores, s), false, s);
  assert.equal(brandSoldAt(undefined, 'anywhere'), true, 'no list = every store');
  for (const b of BRAND_LIST) if (b.key !== 'orion-sleep-system') assert.ok(!('only_stores' in b), b.key);
  assert.ok(LIVE_BRANDS.some((b) => b.key === 'orion-sleep-system') && BRAND_PAGE_PATHS.includes('/orion-sleep-system') && ALL_BRAND_PATHS.includes('/orion-sleep-system'));
  const route = readFileSync(new URL('../app/(en)/orion-sleep-system/page.tsx', import.meta.url), 'utf8');
  assert.match(route, /if \(!brandSoldHere\('orion-sleep-system'\)\) notFound\(\);/);
  assert.match(route, /brandSoldHere\('orion-sleep-system'\) \? brandPageMetadata/);
  assert.match(readFileSync(new URL('../app/sitemap.ts', import.meta.url), 'utf8'), /ALL_BRAND_PATHS\.includes\(r\.path\) && !BRAND_PAGE_PATHS\.includes\(r\.path\)\) continue;/);
  assert.match(readFileSync(new URL('../components/ContentPage.tsx', import.meta.url), 'utf8'), /\.filter\(\(m\) => BRAND_PAGE_PATHS\.includes\(m\.href\)\)/);
});

test('Orion FAQ (extra_faq, shared change): seven questions in the package\'s order, Orion\'s financing wording with no term, no feed financing / HSA question; the FAQPage JSON-LD lists the same seven', () => {
  const { promos, tiles } = brandOffers(OR.json, 'mcallen', feed('v2-example'), '2026-12-23');
  assert.deepEqual(promos, [], 'no Orion offer rows yet');
  const faq = brandFaq(OR.json, LOC, tiles);
  assert.deepEqual(faq.map((f) => f.question), [
    'Where can I try the Orion Sleep System in McAllen?',
    'Do I need a new mattress to use it?',
    'Can each side of the bed be a different temperature?',
    'How long does setup take?',
    'Is Dream Mapping free?',
    'Do you offer financing on the Orion Sleep System?',
    'Do you serve Edinburg, Mission and Pharr?',
  ]);
  assert.equal(faq[0].answer, "At Snooze Mattress, 7913 N 10th St, Suite 130, McAllen, TX 78504. We're open Monday to Saturday 10 AM to 7 PM and Sunday 12 to 6 PM. Call (956) 586-5646 before you visit to make sure it's set up on the floor.");
  assert.equal(faq[2].answer, 'Yes. Each side sets its own temperature, from 50°F to 113°F.');
  assert.equal(faq[5].answer, 'Yes. 0% interest options are available, subject to approved credit. No-credit-check options are offered separately. See store for details.');
  assert.ok(!/months|down payment|60/.test(faq[5].answer), 'no term');
  assert.ok(!faq.some((f) => /HSA|FSA|products\?$/.test(f.question)), 'the feed\'s financing and HSA/FSA questions are hidden');
  const html = ourBody('orion-sleep-system', feed('v2-example'), '2026-12-23');
  assert.equal((html.match(/<details/g) || []).length, 7);
  const ld = brandPageJsonLd(OR, LOC, faq);
  assert.deepEqual((ld[2].mainEntity as { name: string }[]).map((q) => q.name), faq.map((f) => f.question));
  // a brand without extra_faq is unchanged (the shared change is additive)
  assert.ok(!('extra_faq' in HX.json) && !('only_stores' in HX.json));
  assert.equal(brandFaq(HX.json, LOC, brandOffers(HX.json, 'mcallen', feed('v2-example'), '2026-12-16').tiles).length, 6);
});

test('Orion SEO (ORION.md step 7): title 51 and description 152 characters, the template\'s own H1 (the only one), H2/H3 outline, canonical, OG image, JSON-LD WebPage + BreadcrumbList Home › Mattresses › Orion Sleep System + FAQPage; no Review, Product or Offer; the store\'s values filled in the body', () => {
  const m = brandPageMetadata(OR, LOC);
  assert.equal(m.title, 'Orion Sleep System in McAllen, TX | Snooze Mattress');
  assert.equal(String(m.title).length, 51);
  assert.equal(m.description, 'Feel the Orion Sleep System at Snooze Mattress in McAllen. It cools or warms each side of the bed, from 50°F to 113°F, on the mattress you already love.');
  assert.equal(String(m.description).length, 152);
  assert.deepEqual(m.alternates, { canonical: `${SITE}/orion-sleep-system` });
  assert.deepEqual(m.openGraph?.images, [{ url: `${SITE}/brands/orion-sleep-system/img/og-image.jpg`, width: 1200, height: 630 }]);
  const html = ourBody('orion-sleep-system', feed('v2-example'), '2026-12-23');
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.ok(html.includes('<h1 class="snz-h1 or-h1"><b>Orion Sleep System</b> in McAllen, TX</h1>'));
  assert.ok(!/\{\{|\{city\}|\{state\}|\{brand\}|\{phone\}/.test(html));
  for (const v of ['7913 N 10th St', 'Suite 130, McAllen, TX 78504', '(956) 586-5646', 'tel:+19565865646', 'Mon–Sat 10 AM–7 PM', '/booking', '/dream-mapping', '/mattress-financing', 'Edinburg']) assert.ok(html.includes(v), v);
  const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&rsquo;/g, '’').trim();
  const h2s = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((x) => strip(x[1]));
  assert.deepEqual(h2s, ['Try the Orion Sleep System in McAllen', 'What is the Orion Sleep System?', 'One bed, two temperatures.', 'Fits the bed you love.', 'Set your side. It tracks the rest.', 'Curious what’s waking you up?', 'Made to look at home in your Sleep Sanctuary.', 'Why Buy the Orion Sleep System at Snooze Mattress in McAllen', 'Orion Sleep System in McAllen: Common Questions']);
  const h3s = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((x) => strip(x[1]));
  assert.equal(h3s.length, 5, 'the store name and the four why-buy tiles');
  assert.ok(html.includes('0% interest options available') && !/365-Night|25 Year Warranty|25-Year/.test(html), 'fixed why-buy tiles, no mattress guarantee or warranty');
  const ld = brandPageJsonLd(OR, LOC, brandFaq(OR.json, LOC, brandOffers(OR.json, 'mcallen', feed('v2-example'), '2026-12-23').tiles));
  assert.deepEqual(ld.map((n) => n['@type']), ['WebPage', 'BreadcrumbList', 'FAQPage']);
  assert.deepEqual((ld[1].itemListElement as { name: string; item: string }[]).map((c) => [c.name, c.item]), [['Home', `${SITE}/`], ['Mattresses', `${SITE}/mattresses`], ['Orion Sleep System', `${SITE}/orion-sleep-system`]]);
  assert.equal((ld[2].mainEntity as unknown[]).length, 7);
  assert.ok(!/"(Review|Product|Offer|AggregateRating)"/.test(JSON.stringify(ld)), 'no Review, Product or Offer schema (the Trustpilot quotes are Orion\'s customers)');
  assert.ok(!/itemprop|itemtype|vocab=/.test(OR.template), 'no microdata in the template');
});

test('Orion content rules (ORION.md, verified, not edited): no prices, trial or warranty terms; the disclaimer block; "Orion Sleep System" never shortened outside the quotes; Orion colours only (no orange)', () => {
  const text = visibleText(OR.template);
  assert.ok(!text.includes('$'), 'no prices');
  assert.ok(!/trial|warranty|365/i.test(text), 'no trial or warranty terms');
  assert.match(OR.template, /<section class="or-disclaimers">/);
  assert.equal((OR.template.match(/<blockquote/g) || []).length, 2, 'the two Trustpilot quotes');
  const outsideQuotes = OR.template.replace(/<blockquote[\s\S]*?<\/blockquote>/g, '');
  const outsideText = visibleText(outsideQuotes);
  assert.ok((outsideText.match(/Orion Sleep System/g) || []).length >= 8, 'the product is named in full');
  assert.ok(!/Orion Sleep(?! System| Disruption Test)|Orion System|\bOSS\b/.test(outsideText), 'never shortened (Orion the company, its study and its marks are named as Orion)');
  const css = readFileSync(new URL('../public/brands/orion-sleep-system/css/orion.css', import.meta.url), 'utf8');
  const values = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/:\s*([^;{}]+)/g)].map((x) => x[1]);
  const shared = readFileSync(new URL('../public/brands/shared/css/snooze-brand-local.css', import.meta.url), 'utf8');
  const siteOrange = ((shared.match(/--snz-orange:\s*([^;]+);/) || [])[1] || '#F58433').trim().toLowerCase();
  assert.ok(!values.some((v) => /\borange\b|--snz-orange/i.test(v) || v.toLowerCase().includes(siteOrange)), `no orange value in the page styles (site orange ${siteOrange})`);
  assert.ok(css.includes('.orion-wrapper.snz-brand .snz-btn--orange { background: var(--or-blue);'), 'the shared orange button is restyled in Orion blue');
});

test('Orion fonts: Poppins 300/600/700 + Montserrat 400/500/600 (latin) self-hosted with next/font/local, not preloaded, --or-display / --or-body point at them; no Google Fonts URL anywhere on the page', () => {
  const font = readFileSync(new URL('../components/brand-pages/orion-sleep-system/font.ts', import.meta.url), 'utf8');
  assert.match(font, /from 'next\/font\/local'/);
  for (const w of ['300', '600', '700']) { assert.ok(font.includes(`{ path: './fonts/poppins-latin-${w}-normal.woff2', weight: '${w}', style: 'normal' }`), w); assert.ok(existsSync(new URL(`../components/brand-pages/orion-sleep-system/fonts/poppins-latin-${w}-normal.woff2`, import.meta.url)), w); }
  for (const w of ['400', '500', '600']) { assert.ok(font.includes(`{ path: './fonts/montserrat-latin-${w}-normal.woff2', weight: '${w}', style: 'normal' }`), w); assert.ok(existsSync(new URL(`../components/brand-pages/orion-sleep-system/fonts/montserrat-latin-${w}-normal.woff2`, import.meta.url)), w); }
  for (const l of ['OFL-poppins.txt', 'OFL-montserrat.txt']) assert.ok(existsSync(new URL(`../components/brand-pages/orion-sleep-system/fonts/${l}`, import.meta.url)), l);
  assert.equal((font.match(/preload: false/g) || []).length, 2);
  const css = readFileSync(new URL('../components/brand-pages/orion-sleep-system/fonts.module.css', import.meta.url), 'utf8');
  assert.match(css, /--or-display: var\(--font-orion-display\), "Helvetica Neue", Arial, sans-serif;/);
  assert.match(css, /--or-body: var\(--font-orion-body\), "Helvetica Neue", Arial, sans-serif;/);
  const vendor = readFileSync(new URL('../public/brands/orion-sleep-system/css/orion.css', import.meta.url), 'utf8');
  assert.ok(vendor.includes('--or-display: Poppins, "Helvetica Neue", Arial, sans-serif;') && vendor.includes('--or-body: Montserrat, "Helvetica Neue", Arial, sans-serif;'), 'the vendor file is unchanged');
  const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [name, s] of [['font.ts', font], ['fonts.module.css', css], ['orion.css', vendor], ['body', ourBody('orion-sleep-system', feed('v2-example'), '2026-12-23')]]) assert.ok(!/fonts\.(googleapis|gstatic)\.com/.test(code(s)), name);
});

test('Orion jump links and script: #visit and #how with scroll-margin-top 0 under the 84px (69px) sticky header; js/orion.js guards a second run and is loaded once', () => {
  for (const id of ['visit', 'how']) assert.ok(OR.template.includes(`href="#${id}"`), id);
  assert.match(OR.template, /<section class="or-band or-band--warm or-visit" id="visit"/);
  assert.match(OR.template, /<section class="or-band" id="how"/);
  const vendor = readFileSync(new URL('../public/brands/orion-sleep-system/css/orion.css', import.meta.url), 'utf8');
  assert.ok(vendor.includes('.orion-wrapper [id] { scroll-margin-top: 90px; }'), 'the vendor file is unchanged');
  const ours = readFileSync(new URL('../components/brand-pages/orion-sleep-system/fonts.module.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\r\n/g, '\n');
  assert.ok(ours.includes('.fonts :global(.orion-wrapper) :global([id]) {\n  scroll-margin-top: 0;\n}'));
  const js = readFileSync(new URL('../public/brands/orion-sleep-system/js/orion.js', import.meta.url), 'utf8');
  assert.ok(js.includes('window.__orionPage') && js.includes('document.addEventListener("click"') && js.includes('var MIN = 50, MAX = 113;'));
  assert.equal(OR.site.scripts_once, true);
});

test('Orion linking: the home brand carousel shows the Orion logo after the lineup, linked (both marquees, both sets) on the English home; the Spanish strips name it; /cooling-mattresses names the Orion Sleep System once (its first mention links the page)', () => {
  const page = (f: string) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').match(/export const BODY_HTML = ("[\s\S]*");\s*$/)![1]) as string;
  const home = page('app/(en)/content.ts');
  assert.equal((home.match(/<a class="snz-logo-marquee__link" href="\/orion-sleep-system"[^>]*><img [^>]*src="\/brands\/logos\/orion\.svg" width="170" height="58" alt="Orion Sleep System logo"/g) || []).length, 4);
  assert.ok(/alt="DreamFit logo"[\s\S]{0,400}orion\.svg/.test(home), 'after the lineup');
  const es = page('app/es/content.ts');
  assert.equal((es.match(/src="\/brands\/logos\/orion\.svg"[^>]*alt="Logotipo de Orion Sleep System"/g) || []).length, 4);
  assert.ok(!es.includes('href="/orion-sleep-system"'), 'the Spanish strip is not linked, like every other brand there');
  for (const f of ['app/(en)/mattresses/content.ts', 'app/es/mattresses/content.ts']) assert.equal((page(f).match(/<div class="snz-logo-marquee__item"><img [^>]*src="\/brands\/logos\/orion\.svg"/g) || []).length, 4, `${f}: both marquees, both sets (the markup; the payload holds the escaped copies)`);
  const cooling = readFileSync(new URL('../lib/pages/cooling-mattresses.ts', import.meta.url), 'utf8');
  assert.ok(cooling.includes("{ h3: 'Orion Sleep System', paragraphs: ['Keep the mattress you love and add the Orion Sleep System: a Smart Cover and Control Tower that cool or warm each side of the bed, from 50°F to 113°F. The Orion Sleep System is on the floor so you can feel it before you decide.'] }"));
  assert.match(readFileSync(new URL('../components/ContentPage.tsx', import.meta.url), 'utf8'), /'\/cooling-mattresses': \[.*KING_KOIL, ORION\],/);
});
