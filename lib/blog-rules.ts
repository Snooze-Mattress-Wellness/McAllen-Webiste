/* Hide/show, the BLOG ▾ menu and blog on/off: the Snooze Blog Manager's rules, copied from its content contract
   (Snooze-Mattress-Wellness/Blog-App docs/CONTENT-CONTRACT.md §10, "Reference code", December 18, 2026). Pure functions
   with no imports, so the middleware (Edge runtime) and the node tests can use them too. Keep them as the contract has
   them: the Blog Manager's own Menu preview runs the same code. */
export type Visibility = {
  lang: 'en' | 'es' | 'both';
  slug: string;
  es_slug: string | null;
  source: 'repo' | 'manager';
  post_id: string | null;
  hidden: boolean;
  in_nav: boolean;
  nav_order: number | null;
  published_on: string | null;
  /** last change (contract c7622d2; informational) */
  updated_at?: string;
  /** true: serve the post page (both languages) with <meta name="robots" content="noindex"> and X-Robots-Tag: noindex;
      nothing else changes (contract c7622d2 §10; used for test posts). Missing on older rows = false. */
  noindex?: boolean;
};
export type BlogSettings = { blog_enabled: boolean; nav_max_items: number | null };
export type Page = { lang: 'en' | 'es'; slug: string; postId?: string };

/** No row (the store isn't active in the Blog Manager, or the site isn't connected): blog on, the site's own default. */
export const DEFAULT_SETTINGS: BlogSettings = { blog_enabled: true, nav_max_items: null };

/** The visibility row of one post page; undefined = the defaults (visible, in the menu, not pinned). */
export function rowFor(vis: Visibility[], p: Page): Visibility | undefined {
  if (p.postId) {
    const byId = vis.find((v) => v.post_id === p.postId);
    if (byId) return byId;
  }
  return vis.find((v) =>
    p.lang === 'en' ? v.lang !== 'es' && v.slug === p.slug : v.lang === 'es' ? v.slug === p.slug : v.lang === 'both' && v.es_slug === p.slug,
  );
}

export const isHidden = (vis: Visibility[], p: Page) => rowFor(vis, p)?.hidden ?? false;

/** A menu candidate in the menu's language: the site's own posts (title = their menu label) plus listPosts(lang). */
export type MenuPost = Page & { title: string; date: string /* yyyy-mm-dd */; path: string };

/** The BLOG ▾ dropdown. siteDefault: how many the site lists when nav_max_items is null (null = all). */
export function blogMenu<T extends MenuPost>(posts: T[], vis: Visibility[], s: BlogSettings, siteDefault: number | null): T[] {
  if (!s.blog_enabled) return [];
  const pin = (p: MenuPost) => rowFor(vis, p)?.nav_order ?? Number.POSITIVE_INFINITY;
  const menu = posts
    .filter((p) => {
      const r = rowFor(vis, p);
      return !(r?.hidden ?? false) && (r?.in_nav ?? true);
    })
    .sort((a, b) => pin(a) - pin(b) || (a.date === b.date ? 0 : a.date < b.date ? 1 : -1) || a.title.localeCompare(b.title));
  const max = s.nav_max_items ?? siteDefault;
  return max === null ? menu : menu.slice(0, max);
}

/* (`pin(a) - pin(b)` is NaN when neither is pinned; `NaN || …` falls through to the date.) */

/** The blog path a request is for: { es, slug } for /blog, /blog/<slug>, /es/blog, /es/blog/<slug> (trailing slash
    allowed), null for anything else. Used by the middleware for the 307s. */
export function blogRequest(pathname: string): { es: boolean; slug: string | null } | null {
  const m = /^(\/es)?\/blog(?:\/([^/]+))?\/?$/.exec(pathname);
  if (!m) return null;
  let slug: string | null = null;
  if (m[2]) {
    try { slug = decodeURIComponent(m[2]); } catch { slug = m[2]; }
  }
  return { es: Boolean(m[1]), slug };
}

/** Where a blog request goes under these settings: a 307 target (with noindex), or null to serve it. */
/** The post page is served but must not be indexed (contract §10 noindex): the page's own metadata says noindex and the
    middleware adds X-Robots-Tag: noindex to the response. Index, menu, footer and sitemap are unchanged. */
export const isNoindex = (vis: Visibility[], p: Page): boolean => rowFor(vis, p)?.noindex ?? false;

/** Whether a request path is a post page that must carry X-Robots-Tag: noindex (middleware; false for the index pages,
    for redirects and for a blog that is off, which are handled by blogRedirectFor). */
export function blogNoindexFor(pathname: string, vis: Visibility[], settings: BlogSettings): boolean {
  const r = blogRequest(pathname);
  if (!r || !r.slug || !settings.blog_enabled) return false;
  const page = { lang: r.es ? ('es' as const) : ('en' as const), slug: r.slug };
  return !isHidden(vis, page) && isNoindex(vis, page);
}

export function blogRedirectFor(pathname: string, vis: Visibility[], settings: BlogSettings): string | null {
  const r = blogRequest(pathname);
  if (!r) return null;
  if (!settings.blog_enabled) return r.es ? '/es' : '/';
  if (r.slug && isHidden(vis, { lang: r.es ? 'es' : 'en', slug: r.slug })) return r.es ? '/es/blog' : '/blog';
  return null;
}

/** The one cache tag the Blog Manager's webhook may refresh (app/api/blog-revalidate; blog scope lock, December 24,
    2026): every cached Blog Manager read (lib/blog-cms.ts) carries it, and the header's BLOG ▾ menu makes those reads on
    every page, so refreshing it brings the menu up to date everywhere while no other data on a page is touched. */
export const BLOG_NAV_TAG = 'blog-nav';

/** One old URL → new URL pair from blog_public_redirects (a slug change, an unpublished or a deleted post). */
export type BlogRedirectRow = { lang: 'en' | 'es'; from_path: string; to_path: string };

/** Where a gone post URL goes for good (the middleware's 301): the row whose from_path is this post path (trailing
    slash allowed), or null. Only post URLs are looked up (never the index); a row pointing at itself is ignored. */
export function blogMovedTo(pathname: string, redirects: BlogRedirectRow[]): string | null {
  if (!blogRequest(pathname)?.slug) return null;
  const p = pathname.replace(/\/+$/, '');
  const hit = redirects.find((r) => r && typeof r.from_path === 'string' && r.from_path.replace(/\/+$/, '') === p);
  return hit && typeof hit.to_path === 'string' && hit.to_path.startsWith('/') && hit.to_path !== p ? hit.to_path : null;
}
