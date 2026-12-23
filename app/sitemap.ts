import type { MetadataRoute } from 'next';
import MANIFEST from '@/generated/route-manifest.json';
import type { BlogLocale } from '@/lib/blog-posts';
import { getBlogState, type BlogState } from '@/lib/blog-cms';
import { blogPostsInOrder, postLanguages } from '@/lib/blog-list';
import LASTMOD from '@/lib/lastmod.json';
import { ALL_BRAND_PATHS, BRAND_PAGE_PATHS } from '@/lib/brand-pages/brand-list';
import { SITE_URL } from '@/lib/schema';

/* sitemap.xml: the site's only sitemap, built automatically. There is no list of pages to keep up to date.
   - The pages come from generated/route-manifest.json, which scripts/route-manifest.mjs writes at the start of every
     build by scanning app/ for page files. A new page folder (EN under app/(en), ES under app/es) is in the sitemap
     on the deploy that publishes it.
   - Dynamic routes ([slug]) list the URLs their pages are built from: blog posts come from lib/blog-list.ts, the
     same merged list the blog pages read (the repo posts + the posts published in the Snooze Blog Manager, December
     19, 2026). A new post is in the sitemap with no other step; a Blog Manager post as soon as its webhook arrives.
   - Blog Manager settings (content contract §10): hidden posts are left out; while the blog is switched off, /blog,
     /es/blog and every post are left out. Blog Manager redirects are never listed (they aren't pages).
   - A page is left out only if its page sets robots noindex or it is in the EXCLUDE list in
     scripts/route-manifest.mjs.
   - Both languages are listed. When a page has a twin in the other language, the entry carries the same hreflang
     alternates as the pages' own tags: en-US, es-US, and x-default pointing to English.
   - lastmod is given only when the date is real: a blog post's dateModified/datePublished, or the page's
     last-content-commit date from lib/lastmod.json (npm run lastmod). Otherwise there is no lastmod; never the
     build time.
   - URLs are absolute on the production host (lib/schema.ts SITE_URL), written exactly as the pages' canonical
     tags: https, no www, no trailing slash, the home page as the bare origin.
   The build fails if this ever disagrees with the built pages (scripts/check-sitemap.mjs, run by `npm run build`).
   Regenerated at most hourly (ISR), so anything a page lists from a runtime feed shows up within the hour. */
export const revalidate = 3600;

/* languages: a page's own hreflang set (Blog Manager posts: lib/blog-list.ts postLanguages, the same one the page declares) */
type Entry = { path: string; lastModified?: string; twin?: string; languages?: Record<string, string> };

/* Expanders for dynamic routes: each returns the route's URLs from the data its pages are built from. If a dynamic
   route has no expander, the build fails here, so no dynamic route can be silently left out. */
const blogEntries = (locale: BlogLocale, state: BlogState): Entry[] =>
  blogPostsInOrder(locale, state).map((c) =>
    c.repo
      ? { path: c.path, lastModified: c.repo.dateModified || c.repo.datePublished, ...(c.altPath ? { twin: c.altPath } : {}) }
      : { path: c.path, ...(c.cms?.modified_at ? { lastModified: c.cms.modified_at } : {}), languages: postLanguages(c) },
  );
const DYNAMIC: Record<string, (state: BlogState) => Entry[]> = {
  '/blog/[slug]': (state) => blogEntries('en', state),
  '/es/blog/[slug]': (state) => blogEntries('es', state),
};
const isBlogIndex = (p: string) => p === '/blog' || p === '/es/blog';

/** The same page in the other language, by path: /x ↔ /es/x, / ↔ /es. */
const twinOf = (p: string) => (p === '/es' ? '/' : p.startsWith('/es/') ? p.slice(3) : p === '/' ? '/es' : `/es${p}`);
const isEs = (p: string) => p === '/es' || p.startsWith('/es/');
const abs = (p: string) => (p === '/' ? SITE_URL : `${SITE_URL}${p}`);

/* The Shop tab (December 2026): /shop and /es/shop are the only indexable Shop pages (the rest are noindex, so the
   manifest already leaves them out). They exist only while SHOP_ENABLED is true (otherwise they are 404s), so they
   are listed only then; the build guard sees the 404s as noindex and agrees. */
const SHOP_ENABLED = process.env.SHOP_ENABLED === 'true';
const isShop = (p: string) => /^\/(?:es\/)?shop(?:\/|$)/.test(p);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const state = await getBlogState();
  const entries: Entry[] = [];
  for (const r of MANIFEST.routes) {
    if (!r.sitemap) continue;
    if (isShop(r.path) && !SHOP_ENABLED) continue;
    if (isBlogIndex(r.path) && !state.settings.blog_enabled) continue;
    if (ALL_BRAND_PATHS.includes(r.path) && !BRAND_PAGE_PATHS.includes(r.path)) continue; // a brand this store doesn't sell (brand.json only_stores): its route answers 404
    if (!r.dynamic) {
      const lastModified = (LASTMOD as Record<string, string>)[r.path];
      entries.push({ path: r.path, ...(lastModified ? { lastModified } : {}), twin: twinOf(r.path) });
      continue;
    }
    const expand = DYNAMIC[r.path];
    if (!expand) throw new Error(`app/sitemap.ts: dynamic route ${r.path} (${r.file}) has no expander in DYNAMIC: add one that lists its URLs from the data its page is built from`);
    entries.push(...expand(state));
  }
  const listed = new Set(entries.map((e) => e.path));
  return entries.map((e) => {
    if (e.languages) {
      const langs = Object.fromEntries(Object.entries(e.languages).filter(([, p]) => listed.has(p)).map(([k, p]) => [k, abs(p)]));
      return {
        url: abs(e.path),
        ...(e.lastModified ? { lastModified: new Date(e.lastModified) } : {}),
        ...(Object.keys(langs).length ? { alternates: { languages: langs } } : {}),
      };
    }
    const twin = e.twin && listed.has(e.twin) ? e.twin : null;
    const en = twin ? (isEs(e.path) ? twin : e.path) : null;
    const es = twin ? (isEs(e.path) ? e.path : twin) : null;
    return {
      url: abs(e.path),
      ...(e.lastModified ? { lastModified: new Date(e.lastModified) } : {}),
      ...(en && es ? { alternates: { languages: { 'en-US': abs(en), 'es-US': abs(es), 'x-default': abs(en) } } } : {}),
    };
  });
}
