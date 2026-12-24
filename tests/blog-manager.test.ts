/* The Snooze Blog Manager connection (December 19, 2026; Snooze-Mattress-Wellness/Blog-App docs/CONTENT-CONTRACT.md):
   the merged post list, the BLOG ▾ menu, hide / in-menu / blog-off rules, the redirects, the webhook and preview
   signatures, the Markdown helpers, and the routes' settings. No network: the Blog Manager's data is given as state. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { createHmac } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

// lib/blog-posts.ts and the post files import without extensions (Next resolves them); let node do the same here
const ROOT = path.resolve(import.meta.dirname, '..');
registerHooks({
  resolve(spec, ctx, next) {
    const target = spec.startsWith('@/') ? pathToFileURL(path.join(ROOT, spec.slice(2))).href : spec;
    if (/\.json$/.test(target)) return { ...next(target, ctx), importAttributes: { type: 'json' } };
    try { return next(target, ctx); } catch (e) {
      if (/^(\.|file:)/.test(target) && !/\.[cm]?[jt]sx?$/.test(target)) return next(`${target}.ts`, ctx);
      throw e;
    }
  },
  load(url, ctx, next) {
    return /\.json$/.test(url) ? next(url, { ...ctx, importAttributes: { type: 'json' } }) : next(url, ctx);
  },
});

const { blogPosts, blogPostsInOrder, blogNavData, blogAltPaths, postLanguages, relatedCards, cmsCard, cmsCategory, SITE_MENU_DEFAULT } = await import('../lib/blog-list.ts');
const { blogMenu, blogMovedTo, blogRedirectFor, blogRequest, blogNoindexFor, isHidden, isNoindex, rowFor, BLOG_NAV_TAG, DEFAULT_SETTINGS } = await import('../lib/blog-rules.ts');
const { verifyWebhook, webhookScope, signPreviewToken, verifyPreviewToken } = await import('../lib/blog-hmac.ts');
const { linkKind, sizeFromName, wordCount, isBlogImage } = await import('../lib/blog-md.ts');
const { BLOG_NAV, BLOG_NAV_ES } = await import('../lib/blog-nav.ts');
const { BLOG_SLUGS } = await import('../lib/blog-slugs.ts');
const { relatedPosts, POSTS, POSTS_ES } = await import('../lib/blog-posts.ts');
const { alternateHref } = await import('../lib/i18n.ts');

const read = (p: string) => readFileSync(path.join(ROOT, p), 'utf8');

/* McAllen's rows as the Blog Manager registered them on December 18-19, 2026 (its message, read from the live database):
   six repo posts, all visible and in the menu, pinned 1-6 in that day's dropdown order; nav_max_items 6 */
const ORDER = ['hotSleep', 'hybrid', 'sizes', 'customFit', 'dreamMapping', 'wakingUpSore'] as const;
const VIS = ORDER.map((k, i) => ({ lang: 'both' as const, slug: BLOG_SLUGS[k].en, es_slug: BLOG_SLUGS[k].es, source: 'repo' as const, post_id: null, hidden: false, in_nav: true, nav_order: i + 1, published_on: null }));
const SETTINGS = { blog_enabled: true, nav_max_items: 6 };
const connected = (over: Record<string, unknown> = {}) => ({ connected: true, settings: SETTINGS, vis: VIS, cms: { en: [], es: [] }, ...over }) as any;

const PID = '0b8e7a5e-1111-4222-8333-944455556666';
const IMG = 'https://hkwireahkdnbnuhrwhhc.supabase.co/storage/v1/object/public/blog-images/posts/2026/abc-1600x900.webp';
const cms = (lang: 'en' | 'es', slug: string, alt: string | null, over: Record<string, unknown> = {}) => ({
  post_id: PID, store_key: 'mcallen', lang, slug, alt_slug: alt, title: lang === 'en' ? 'TEST – delete' : 'PRUEBA – borrar',
  meta_title: 'TEST', meta_description: 'Test post', excerpt: 'First sentence.', body_md: '## Heading\n\nSome **bold** words.',
  faq: [{ q: 'Q?', a: 'A.' }], image_url: IMG, image_width: 1600, image_height: 900, image_alt: 'alt', author_name: null,
  read_minutes: 3, published_at: '2026-12-19T15:00:00Z', modified_at: '2026-12-19T15:00:00Z', published_date: '2026-12-19', modified_date: '2026-12-19', version: 1, ...over,
});
const withPost = (over: Record<string, unknown> = {}, settings = SETTINGS) =>
  connected({ settings, vis: [...VIS, { lang: 'both', slug: 'test-delete', es_slug: 'prueba-borrar', source: 'manager', post_id: PID, hidden: false, in_nav: true, nav_order: null, published_on: '2026-12-19' }], cms: { en: [cms('en', 'test-delete', 'prueba-borrar')], es: [cms('es', 'prueba-borrar', 'test-delete')] }, ...over });

const menuOf = (lang: 'en' | 'es', st: any) => blogNavData(lang, st);
const fixed = (list: typeof BLOG_NAV) => list.map((n) => ({ label: n.label, href: n.href, desc: n.blurb }));

test('the menu is today\'s dropdown, word for word, connected (pinned 1-6, max 6) and not connected', () => {
  assert.equal(SITE_MENU_DEFAULT, 6);
  assert.deepEqual(menuOf('en', connected()), { enabled: true, items: fixed(BLOG_NAV) });
  assert.deepEqual(menuOf('es', connected()), { enabled: true, items: fixed(BLOG_NAV_ES) });
  const off = { connected: false, settings: DEFAULT_SETTINGS, vis: [], cms: { en: [], es: [] } };
  assert.deepEqual(menuOf('en', off), { enabled: true, items: fixed(BLOG_NAV) });
  assert.deepEqual(menuOf('es', off), { enabled: true, items: fixed(BLOG_NAV_ES) });
});

test('a new Blog Manager post: in the index and related lists; in the menu only when there is room (max 6 is full)', () => {
  const st = withPost();
  assert.equal(blogPosts('en', st)[0].slug, 'test-delete');
  assert.equal(blogPosts('es', st)[0].slug, 'prueba-borrar');
  assert.ok(!menuOf('en', st).items.some((i) => i.href === '/blog/test-delete'), 'six pinned posts fill a menu of six');
  const roomy = withPost({}, { blog_enabled: true, nav_max_items: 7 });
  assert.deepEqual(menuOf('en', roomy).items.at(-1), { label: 'TEST – delete', href: '/blog/test-delete' });
  assert.deepEqual(menuOf('es', roomy).items.at(-1), { label: 'PRUEBA – borrar', href: '/blog/prueba-borrar' });
  assert.deepEqual(menuOf('en', roomy).items.slice(0, 6), fixed(BLOG_NAV), 'the pinned posts keep their places and their own text');
  // no maximum set in the Blog Manager: the site's own default, six
  const dflt = withPost({}, { blog_enabled: true, nav_max_items: null });
  assert.equal(menuOf('en', dflt).items.length, SITE_MENU_DEFAULT);
});

test('in_nav = false: out of the dropdown only (index, related, sitemap list keep it)', () => {
  const vis = VIS.map((v) => (v.slug === BLOG_SLUGS.sizes.en ? { ...v, in_nav: false } : v));
  const st = connected({ vis });
  assert.ok(!menuOf('en', st).items.some((i) => i.href === `/blog/${BLOG_SLUGS.sizes.en}`));
  assert.ok(!menuOf('es', st).items.some((i) => i.href === `/blog/${BLOG_SLUGS.sizes.es}`));
  assert.ok(blogPosts('en', st).some((c) => c.slug === BLOG_SLUGS.sizes.en));
  assert.ok(blogPostsInOrder('es', st).some((c) => c.slug === BLOG_SLUGS.sizes.es));
});

test('hidden: out of the index, menu and related lists in both languages; the URL 307s to the blog index', () => {
  const vis = VIS.map((v) => (v.slug === BLOG_SLUGS.dreamMapping.en ? { ...v, hidden: true } : v));
  const st = connected({ vis });
  for (const lang of ['en', 'es'] as const) {
    const slug = BLOG_SLUGS.dreamMapping[lang];
    assert.ok(!blogPosts(lang, st).some((c) => c.slug === slug));
    assert.ok(!menuOf(lang, st).items.some((i) => i.href === `/blog/${slug}`));
    assert.ok(isHidden(vis, { lang, slug }));
  }
  assert.equal(blogRedirectFor(`/blog/${BLOG_SLUGS.dreamMapping.en}`, vis, SETTINGS), '/blog');
  assert.equal(blogRedirectFor(`/es/blog/${BLOG_SLUGS.dreamMapping.es}`, vis, SETTINGS), '/es/blog');
  assert.equal(blogRedirectFor(`/blog/${BLOG_SLUGS.hybrid.en}`, vis, SETTINGS), null);
  assert.equal(blogRedirectFor('/blog', vis, SETTINGS), null);
  // a hidden Blog Manager post matches by post id
  const pv = [{ ...VIS[0], slug: 'x', es_slug: 'y', source: 'manager' as const, post_id: PID, hidden: true }];
  assert.equal(rowFor(pv, { lang: 'en', slug: 'other', postId: PID })?.hidden, true);
});

test('noindex (contract c7622d2 §10): the post page is served in both languages with meta robots noindex + X-Robots-Tag noindex; index, menu, related and sitemap list unchanged; hidden and blog-off still redirect instead', () => {
  const vis = VIS.map((v) => (v.slug === BLOG_SLUGS.dreamMapping.en ? { ...v, noindex: true } : v));
  const st = connected({ vis });
  for (const lang of ['en', 'es'] as const) {
    const slug = BLOG_SLUGS.dreamMapping[lang];
    assert.equal(isNoindex(vis, { lang, slug }), true, lang);
    assert.equal(blogNoindexFor(`${lang === 'es' ? '/es' : ''}/blog/${slug}`, vis, SETTINGS), true, lang);
    assert.ok(blogPosts(lang, st).some((c) => c.slug === slug), 'still listed');
    assert.ok(menuOf(lang, st).items.some((i) => i.href === `/blog/${slug}`), 'still in the menu');
    assert.equal(blogRedirectFor(`${lang === 'es' ? '/es' : ''}/blog/${slug}`, vis, SETTINGS), null, 'served, not redirected');
  }
  assert.equal(isNoindex(vis, { lang: 'en', slug: BLOG_SLUGS.hybrid.en }), false, 'other posts');
  assert.equal(isNoindex(VIS, { lang: 'en', slug: BLOG_SLUGS.dreamMapping.en }), false, 'a row without the column (older data) = false');
  assert.equal(blogNoindexFor('/blog', vis, SETTINGS), false, 'never the index');
  assert.equal(blogNoindexFor(`/blog/${BLOG_SLUGS.dreamMapping.en}`, vis, { ...SETTINGS, blog_enabled: false }), false, 'blog off: the redirect handles it');
  const both = vis.map((v) => (v.noindex ? { ...v, hidden: true } : v));
  assert.equal(blogNoindexFor(`/blog/${BLOG_SLUGS.dreamMapping.en}`, both, SETTINGS), false, 'hidden wins (307)');
  // a Blog Manager post matches by post id
  const pv = [{ ...VIS[0], slug: 'x', es_slug: 'y', source: 'manager' as const, post_id: PID, noindex: true }];
  assert.equal(isNoindex(pv, { lang: 'en', slug: 'other', postId: PID }), true);
  // the middleware adds the header on the served page; the page metadata carries the meta tag in both branches
  const mw = read('middleware.ts');
  assert.match(mw, /noindex = blogNoindexFor\(pathname, st\.vis, st\.settings\);/);
  assert.match(mw, /if \(noindex\) res\.headers\.set\('X-Robots-Tag', 'noindex'\);/);
  const pages = read('components/blog/pages.tsx');
  assert.equal((pages.match(/\? \{ robots: 'noindex' \} : \{\}/g) || []).length, 2, 'cms and repo metadata');
  assert.match(pages, /isNoindex\(r\.state\.vis, \{ lang: locale, slug, postId: row\.post_id \}\)/);
});

test('blog switched off: no posts, no menu item, no switch pairs; /blog, /es/blog and every post 307 home', () => {
  const st = withPost({ settings: { blog_enabled: false, nav_max_items: 6 } }, { blog_enabled: false, nav_max_items: 6 });
  assert.deepEqual(blogPosts('en', st), []);
  assert.deepEqual(menuOf('en', st), { enabled: false, items: [] });
  assert.deepEqual(menuOf('es', st), { enabled: false, items: [] });
  assert.deepEqual(blogAltPaths(st), {});
  const off = { blog_enabled: false, nav_max_items: 6 };
  for (const [p, to] of [['/blog', '/'], ['/blog/', '/'], ['/es/blog', '/es'], [`/blog/${BLOG_SLUGS.hybrid.en}`, '/'], [`/es/blog/${BLOG_SLUGS.hybrid.es}`, '/es'], ['/blog/test-delete', '/']]) assert.equal(blogRedirectFor(p, VIS, off), to, p);
  assert.equal(blogRedirectFor('/mattresses', VIS, off), null);
  assert.equal(blogRedirectFor('/blog-preview', VIS, off), null, 'the preview page is not a blog URL');
  assert.equal(blogRequest('/blog/a/b'), null);
});

test('the Blog Manager post wins on the same slug (and keeps the repo post\'s index category)', () => {
  const slug = BLOG_SLUGS.hybrid.en;
  const st = connected({ cms: { en: [cms('en', slug, null, { title: 'New text' })], es: [] } });
  const hits = blogPosts('en', st).filter((c) => c.slug === slug);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].source, 'manager');
  assert.equal(hits[0].title, 'New text');
  assert.equal(hits[0].category, POSTS.find((p) => p.slug === slug)?.category);
});

test('with no Blog Manager post, related posts and list order are exactly the repo posts\' (existing pages unchanged)', () => {
  for (const [lang, posts] of [['en', POSTS], ['es', POSTS_ES]] as const) {
    const st = connected();
    assert.deepEqual(blogPostsInOrder(lang, st).map((c) => c.slug), posts.map((p) => p.slug));
    for (const p of posts) assert.deepEqual(relatedCards(blogPosts(lang, st), p.slug).map((c) => c.slug), relatedPosts(p.slug, lang).map((r) => r.slug), `${lang} ${p.slug}`);
  }
});

test('Blog Manager post card: dates, read time and byline in the repo posts\' words; images only from the bucket', () => {
  const en = cmsCard(cms('en', 'a', 'b') as any);
  assert.equal(en.dateDisplay, 'December 19, 2026');
  assert.equal(en.readTime, '3 min read');
  assert.equal(en.byline, 'Snooze mattress + wellness in McAllen');
  assert.equal(en.path, '/blog/a');
  assert.equal(en.altPath, '/es/blog/b');
  const es = cmsCard(cms('es', 'b', 'a', { author_name: 'Snooze Mattress + Wellness in McAllen', modified_date: '2026-12-20' }) as any);
  assert.equal(es.dateDisplay, '19 de diciembre de 2026');
  assert.equal(es.readTime, '3 min de lectura');
  assert.equal(es.byline, 'Snooze Mattress + Wellness in McAllen');
  assert.equal(es.dateModified, '2026-12-20');
  assert.equal(es.altPath, '/blog/a');
  assert.equal(cmsCard(cms('en', 'a', null, { image_url: 'https://evil.example/x-1600x900.webp' }) as any).image, null);
  assert.equal(cmsCard(cms('en', 'a', null, { image_url: null }) as any).image, null);
});

test('hreflang of a post and the language switch: the real pair, or the other blog index when there is none', () => {
  assert.deepEqual(postLanguages({ lang: 'en', path: '/blog/a', altPath: '/es/blog/b' }), { 'en-US': '/blog/a', 'es-US': '/es/blog/b', 'x-default': '/blog/a' });
  assert.deepEqual(postLanguages({ lang: 'es', path: '/es/blog/b', altPath: '/blog/a' }), { 'en-US': '/blog/a', 'es-US': '/es/blog/b', 'x-default': '/blog/a' });
  assert.deepEqual(postLanguages({ lang: 'en', path: '/blog/a', altPath: null }), { 'en-US': '/blog/a', 'x-default': '/blog/a' });
  assert.deepEqual(postLanguages({ lang: 'es', path: '/es/blog/b', altPath: null }), { 'es-US': '/es/blog/b' });
  const st = connected({ cms: { en: [cms('en', 'test-delete', 'prueba-borrar'), cms('en', 'only-en', null)], es: [cms('es', 'prueba-borrar', 'test-delete')] } });
  const alt = blogAltPaths(st);
  assert.deepEqual(alt, { '/blog/test-delete': '/es/blog/prueba-borrar', '/blog/only-en': '/es/blog', '/es/blog/prueba-borrar': '/blog/test-delete' });
  assert.equal(alternateHref('/blog/test-delete', 'es', alt), '/es/blog/prueba-borrar');
  assert.equal(alternateHref('/blog/test-delete', 'en', alt), '/blog/test-delete');
  assert.equal(alternateHref('/es/blog/prueba-borrar', 'en', alt), '/blog/test-delete');
  assert.equal(alternateHref('/blog/only-en', 'es', alt), '/es/blog');
  // repo posts keep their pairs (lib/blog-slugs.ts) with or without the map
  assert.equal(alternateHref(`/blog/${BLOG_SLUGS.hybrid.en}`, 'es', alt), `/es/blog/${BLOG_SLUGS.hybrid.es}`);
  assert.equal(alternateHref(`/blog/${BLOG_SLUGS.hybrid.en}`, 'es'), `/es/blog/${BLOG_SLUGS.hybrid.es}`);
});

test('blogMenu is the contract\'s reference code: pinned first, then newest, same day title A-Z, at most the max', () => {
  const p = (slug: string, date: string, title = slug) => ({ lang: 'en' as const, slug, title, date, path: `/blog/${slug}` });
  const vis = [{ lang: 'en' as const, slug: 'pin2', es_slug: null, source: 'repo' as const, post_id: null, hidden: false, in_nav: true, nav_order: 2, published_on: null }, { lang: 'en' as const, slug: 'pin1', es_slug: null, source: 'repo' as const, post_id: null, hidden: false, in_nav: true, nav_order: 1, published_on: null }];
  const out = blogMenu([p('old', '2020-01-01'), p('b', '2026-01-01', 'B'), p('a', '2026-01-01', 'A'), p('pin2', '2019-01-01'), p('pin1', '2018-01-01')], vis, { blog_enabled: true, nav_max_items: null }, null);
  assert.deepEqual(out.map((x) => x.slug), ['pin1', 'pin2', 'a', 'b', 'old']);
  assert.deepEqual(blogMenu([p('a', '2026-01-01'), p('b', '2025-01-01')], [], { blog_enabled: true, nav_max_items: null }, 1).map((x) => x.slug), ['a']);
});

const SECRET = 'test-secret-not-real';
const sign = (raw: string) => createHmac('sha256', SECRET).update(raw).digest('hex');

test('webhook: signature over the raw body, 5-minute timestamp, this store only', () => {
  const now = 1_766_150_000;
  const raw = JSON.stringify({ paths: ['/blog', '/es/blog', '/blog/x', '/sitemap.xml'], scope: 'layout', store_key: 'mcallen', timestamp: now });
  assert.equal(verifyWebhook(raw, sign(raw), String(now), SECRET, 'mcallen', now).ok, true);
  assert.equal(verifyWebhook(raw, sign(raw).toUpperCase(), String(now), SECRET, 'mcallen', now).ok, true, 'hex in either case');
  const bad = (r: ReturnType<typeof verifyWebhook>) => (r.ok ? 200 : r.status);
  assert.equal(bad(verifyWebhook(raw, sign(raw + ' '), String(now), SECRET, 'mcallen', now)), 401, 'forged');
  assert.equal(bad(verifyWebhook(raw, null, String(now), SECRET, 'mcallen', now)), 401, 'missing');
  assert.equal(bad(verifyWebhook(raw, sign(raw), String(now), '', 'mcallen', now)), 401, 'no secret set');
  assert.equal(bad(verifyWebhook(raw, sign(raw), String(now + 1), SECRET, 'mcallen', now)), 401, 'header differs from body');
  assert.equal(bad(verifyWebhook(raw, sign(raw), String(now), SECRET, 'mcallen', now + 301)), 401, 'too old');
  assert.equal(bad(verifyWebhook(raw, sign(raw), String(now), SECRET, 'brownsville', now)), 403, 'another store');
  assert.equal(bad(verifyWebhook('not json', sign('not json'), String(now), SECRET, 'mcallen', now)), 400);
});

test('webhook scope (blog scope lock): blog pages and the sitemap only, the "blog-nav" tag only; anything else refuses the whole call', () => {
  assert.equal(BLOG_NAV_TAG, 'blog-nav');
  assert.deepEqual(webhookScope({ paths: ['/blog', '/es/blog', '/blog/a-b', '/es/blog/c', '/sitemap.xml', '/blog'] }), { ok: true, paths: ['/blog', '/es/blog', '/blog/a-b', '/es/blog/c', '/sitemap.xml'], tags: ['blog-nav'] }, 'no tags listed (the contract\'s "layout" calls) = the menu tag');
  assert.deepEqual(webhookScope({ paths: [], tags: ['blog-nav', 'blog-nav'] }), { ok: true, paths: [], tags: ['blog-nav'] }, 'a menu-only call');
  assert.deepEqual(webhookScope({ paths: ['/blog'], tags: [] }), { ok: true, paths: ['/blog'], tags: [] }, 'paths only');
  for (const p of ['/', '/es', '/shop', '/mattresses', '/blog/a/b', '/api/revalidate', 'blog', '/blog?x=1', '/blog/', '/blog-preview', 'https://evil.example/blog', 5]) {
    assert.deepEqual(webhookScope({ paths: ['/blog', p as string] }), { ok: false, reason: 'path out of scope' }, String(p));
  }
  assert.deepEqual(webhookScope({ paths: ['/blog'], tags: ['promo'] }), { ok: false, reason: 'tag out of scope' });
  assert.deepEqual(webhookScope({ paths: ['/blog'], tags: ['blog-nav', 'shop-catalog'] }), { ok: false, reason: 'tag out of scope' });
  assert.deepEqual(webhookScope({ paths: ['/blog'], tags: ['blog'] }), { ok: false, reason: 'tag out of scope' }, 'the old tag names are gone');
  assert.deepEqual(webhookScope({ paths: ['/blog'], tags: 'blog-nav' as unknown as string[] }), { ok: false, reason: 'bad tags' });
});

test('preview token: the Blog Manager\'s format; signature, expiry, store, post and language all checked', () => {
  const now = 1_766_150_000;
  const tok = signPreviewToken({ p: PID, s: 'mcallen', l: 'es', e: now + 1800 }, SECRET);
  const ok = (t: string, exp = { post: PID, lang: 'es', store: 'mcallen' }, at = now) => verifyPreviewToken(t, exp, SECRET, at);
  assert.equal(ok(tok).ok, true);
  assert.equal(ok(tok, { post: PID, lang: 'en', store: 'mcallen' }).ok, false);
  assert.equal(ok(tok, { post: 'other', lang: 'es', store: 'mcallen' }).ok, false);
  assert.equal(ok(tok, { post: PID, lang: 'es', store: 'brownsville' }).ok, false);
  assert.equal(ok(tok, undefined, now + 1801).ok, false, 'expired');
  assert.equal(ok(tok.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A'))).ok, false, 'tampered signature');
  assert.equal(ok('garbage').ok, false);
  assert.equal(verifyPreviewToken(tok, { post: PID, lang: 'es', store: 'mcallen' }, '', now).ok, false, 'no secret set');
  // the same bytes the Blog Manager's Web Crypto signer produces: base64url(JSON) + "." + base64url(HMAC)
  const [payload] = tok.split('.');
  assert.deepEqual(JSON.parse(Buffer.from(payload, 'base64url').toString()), { p: PID, s: 'mcallen', l: 'es', e: now + 1800 });
});

test('Markdown helpers: links, image sizes and word count', () => {
  assert.equal(linkKind('/mattresses'), 'internal');
  assert.equal(linkKind('#faq'), 'anchor');
  assert.equal(linkKind('https://example.com'), 'external');
  assert.equal(linkKind('mailto:a@b.c'), 'mail');
  assert.equal(linkKind('tel:+19565551234'), 'mail');
  for (const bad of ['javascript:alert(1)', 'JAVASCRIPT:x', 'data:text/html,x', 'http://x', '//evil.com', 'vbscript:x', '', undefined]) assert.equal(linkKind(bad), null, String(bad));
  assert.deepEqual(sizeFromName(IMG), { width: 1600, height: 900 });
  assert.equal(sizeFromName('https://x/y.webp'), null);
  assert.equal(isBlogImage(IMG), true);
  assert.equal(isBlogImage('https://hkwireahkdnbnuhrwhhc.supabase.co/storage/v1/object/public/other/x.webp'), false);
  assert.equal(wordCount('## Two words\n\nOne **two** [three](/x) four.\n\n![alt text](https://x/y.webp)\n\n- five\n1. six'), 8);
});

test('routes: dynamic slugs with ISR, preview pages noindex and dynamic, webhook reads the raw body, no service key', () => {
  for (const d of ['app/(en)/blog', 'app/es/blog']) {
    const post = read(`${d}/[slug]/page.tsx`);
    assert.match(post, /export const dynamicParams = true;/);
    assert.match(post, /export const revalidate = 3600;/);
    assert.match(read(`${d}/page.tsx`), /export const revalidate = 3600;/);
  }
  for (const f of ['app/(en)/blog-preview/page.tsx', 'app/es/blog-preview/page.tsx']) {
    const s = read(f);
    assert.match(s, /export const dynamic = 'force-dynamic';/);
    assert.match(s, /robots: \{ index: false, follow: false \}/);
  }
  assert.match(read('next.config.ts'), /source: '\/blog-preview', headers: noindex/);
  const hook = read('app/api/blog-revalidate/route.ts');
  assert.match(hook, /await req\.text\(\)/);
  assert.match(hook, /if \(scope\.tags\.includes\(BLOG_NAV_TAG\)\) revalidateTag\(BLOG_NAV_TAG\);/, 'the one tag');
  assert.match(hook, /for \(const p of scope\.paths\) revalidatePath\(p\);/);
  assert.doesNotMatch(hook, /revalidateTag\('blog(-list)?'\)|'layout'/, 'never another tag, never the whole layout');
  assert.match(hook, /return Response\.json\(\{ error: scope\.reason \}, \{ status: 400/, 'out of scope: 400');
  assert.doesNotMatch(hook, /console\.log\([^)]*(raw|paths\)|body|reason|\$\{p\})/, 'logs codes and counts only');
  // every cached Blog Manager read carries the one tag; the old tags are gone
  const cmsSrc = read('lib/blog-cms.ts');
  assert.match(cmsSrc, /const cached = \(\) => \(\{ next: \{ revalidate: 3600, tags: \[BLOG_NAV_TAG\] \} \}\);/);
  assert.doesNotMatch(cmsSrc, /'blog-list'|tags: \['blog'|blog:\$\{lang\}/);
  assert.match(read('app/api/blog-preview/route.ts'), /status: 400/);
  // never the service role key on a store site
  const src = ['lib/blog-cms.ts', 'middleware.ts', 'app/api/blog-revalidate/route.ts', 'app/api/blog-preview/route.ts', 'components/blog/preview.tsx', '.env.example'].map(read).join('\n');
  assert.doesNotMatch(src, /SERVICE_ROLE/);
  for (const name of ['BLOG_SUPABASE_URL', 'BLOG_SUPABASE_ANON_KEY', 'BLOG_STORE_KEY', 'BLOG_WEBHOOK_SECRET']) assert.match(read('.env.example'), new RegExp(`^${name}=$`, 'm'), name);
  // the middleware still skips the API routes and static files
  assert.match(read('middleware.ts'), /matcher: \['\/\(\(\?!api\/\|_next\/\|assets\//);
  assert.ok(existsSync(path.join(ROOT, 'lib/blog-rules.ts')));
});

test('the root layouts stay synchronous: only the strip and the header wait for the blog list (head order unchanged)', () => {
  for (const f of ['app/(en)/layout.tsx', 'app/es/layout.tsx']) {
    const s = read(f);
    assert.match(s, /export default function RootLayout/, f);
    assert.doesNotMatch(s, /getBlogState|await /, f);
    assert.match(s, /<BlogTopBar locale="(en|es)" \/>/, f);
    assert.match(s, /<BlogSiteHeader locale="(en|es)" shop=\{shop\.enabled\} \/>/, f);
  }
  assert.match(read('components/blog/BlogChrome.tsx'), /const blogState = cache\(getBlogState\);/);
});

test('a Blog Manager post joins its category section (its category column); none or unknown = "Latest articles"', () => {
  assert.equal(cmsCategory('problems'), 'problems');
  assert.equal(cmsCategory('dreamMapping'), 'dreamMapping');
  assert.equal(cmsCategory('Dream Mapping'), 'dreamMapping');
  assert.equal(cmsCategory('dream-mapping'), 'dreamMapping');
  assert.equal(cmsCategory('CHOOSING'), 'choosing');
  for (const v of ['other', '', null, undefined, 3, 'Choosing a Mattress']) assert.equal(cmsCategory(v), undefined, String(v));
  assert.equal(cmsCard(cms('en', 'a', null, { category: 'problems' }) as any).category, 'problems');
  assert.equal(cmsCard(cms('en', 'a', null) as any).category, undefined, 'no column (older rows)');
  assert.equal(cmsCard(cms('en', 'a', null, { category: null }) as any).category, undefined);
  // the same slug as a repo post: the repo post's section wins (the page keeps its place)
  assert.equal(cmsCard(cms('en', BLOG_SLUGS.hybrid.en, null, { category: 'problems' }) as any, 'choosing').category, 'choosing');
  const st = connected({ cms: { en: [cms('en', 'sore-back', null, { category: 'problems' }), cms('en', 'no-cat', null)], es: [cms('es', 'espalda', null, { category: 'Problems' })] } });
  assert.equal(blogPosts('en', st).find((c) => c.slug === 'sore-back')?.category, 'problems');
  assert.equal(blogPosts('en', st).find((c) => c.slug === 'no-cat')?.category, undefined);
  assert.equal(blogPosts('es', st).find((c) => c.slug === 'espalda')?.category, 'problems');
  // the index: posts without a category under "Latest articles", the rest grouped by category (components/blog/pages.tsx)
  const pages = read('components/blog/pages.tsx');
  assert.match(pages, /const latest = posts\.filter\(\(p\) => !p\.category\);/);
  assert.match(pages, /const items = posts\.filter\(\(p\) => p\.category === c\);/);
});

test('a gone post URL (blog_public_redirects): 301 from the middleware; the page keeps its 308 for a request the memo missed', () => {
  const rows = [{ lang: 'en' as const, from_path: '/blog/old-slug', to_path: '/blog/new-slug' }, { lang: 'es' as const, from_path: '/es/blog/borrado', to_path: '/es/blog' }, { lang: 'en' as const, from_path: '/blog/self', to_path: '/blog/self' }];
  assert.equal(blogMovedTo('/blog/old-slug', rows), '/blog/new-slug');
  assert.equal(blogMovedTo('/blog/old-slug/', rows), '/blog/new-slug', 'trailing slash');
  assert.equal(blogMovedTo('/es/blog/borrado', rows), '/es/blog');
  assert.equal(blogMovedTo('/blog/self', rows), null, 'never to itself');
  assert.equal(blogMovedTo('/blog/live-post', rows), null);
  assert.equal(blogMovedTo('/blog', rows), null, 'never the index');
  assert.equal(blogMovedTo('/mattresses', rows), null, 'only blog URLs are looked up');
  assert.equal(blogMovedTo('/blog/old-slug', []), null);
  const mw = read('middleware.ts');
  assert.match(mw, /read<BlogRedirectRow\[\]>\('blog_public_redirects'\)/);
  assert.match(mw, /const gone = st\.settings\.blog_enabled \? blogMovedTo\(pathname, st\.redirects\) : null;/);
  assert.match(mw, /if \(gone\) return NextResponse\.redirect\(new URL\(gone, origin\), 301\);/);
  assert.match(read('components/blog/pages.tsx'), /if \(r\.kind === 'moved'\) return permanentRedirect\(r\.to\);/);
});

test('Markdown: the URL filter keeps the contract\'s link kinds (tel: included) and nothing else', () => {
  const md = read('components/blog/Markdown.tsx');
  assert.match(md, /const keepUrl = \(url: string\) => \(linkKind\(url\) \? url : ''\);/);
  assert.match(md, /urlTransform=\{keepUrl\}/);
  assert.doesNotMatch(md, /from 'rehype-raw'|rehypePlugins|skipHtml/, 'raw HTML stays text (contract §3)');
  for (const u of ['/mattresses', '#faq', 'https://example.com', 'mailto:a@b.c', 'tel:+19565551234']) assert.ok(linkKind(u), u);
  for (const u of ['javascript:alert(1)', 'http://example.com', '//evil.example', 'data:text/html,x', 'vbscript:x']) assert.equal(linkKind(u), null, u);
});
