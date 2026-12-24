/* Posts written in the Snooze Blog Manager (content contract §2, Snooze-Mattress-Wellness/Blog-App
   docs/CONTENT-CONTRACT.md): this store's PUBLISHED rows, its hide/menu settings and its redirects, read from Supabase
   through the read-only database functions with the anon key. No table is ever read or written directly; the anon key
   can only call these functions (RLS, no grants).
   Settings (Vercel, Production + Preview): BLOG_SUPABASE_URL, BLOG_SUPABASE_ANON_KEY, BLOG_STORE_KEY (mcallen),
   BLOG_WEBHOOK_SECRET. While any of the first three is missing the blog runs on its repo posts alone, exactly as before
   (no request is made).
   Every read is a cached fetch (1 hour) tagged "blog-nav" (lib/blog-rules.ts BLOG_NAV_TAG; blog scope lock, December
   24, 2026): the header's BLOG ▾ menu makes these reads on every page, and "blog-nav" is the one tag the Blog Manager's
   webhook (app/api/blog-revalidate) may refresh, so the menu and the blog pages are current within seconds of a change
   while nothing else on a page is touched. A failed read THROWS: Next then keeps serving the last good page instead of
   caching one without posts. The draft for a preview is never cached. */
import { BLOG_NAV_TAG, DEFAULT_SETTINGS, type BlogSettings, type Visibility } from './blog-rules.ts';

export type BlogLang = 'en' | 'es';

/** One published post in one language (contract §2). Unknown extra columns are ignored. */
export type CmsPost = {
  post_id: string;
  store_key: string;
  lang: BlogLang;
  slug: string;
  alt_slug: string | null;
  title: string;
  meta_title: string;
  meta_description: string;
  excerpt: string;
  body_md: string;
  faq: { q: string; a: string }[] | null;
  image_url: string | null;
  image_width: number | null;
  image_height: number | null;
  image_alt: string | null;
  author_name: string | null;
  read_minutes: number | null;
  published_at: string;
  modified_at: string;
  published_date: string;
  modified_date: string;
  version: number;
  /** the index section (choosing | problems | dreamMapping; a column added December 24, 2026): null or missing = none,
      the post leads the index under "Latest articles" (lib/blog-list.ts cmsCategory) */
  category?: string | null;
};
export type CmsRedirect = { lang: BlogLang; from_path: string; to_path: string };

type Env = { base: string; key: string; store: string };
/* read as static process.env members (Next inlines nothing here; the server reads them at run time) */
export function blogEnv(): Env | null {
  const base = (process.env.BLOG_SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.BLOG_SUPABASE_ANON_KEY || '';
  const store = process.env.BLOG_STORE_KEY || '';
  return base && key && store ? { base, key, store } : null;
}
export const blogConnected = () => blogEnv() !== null;

async function rpc<T>(env: Env, fn: string, params: Record<string, string>, init: RequestInit & { next?: { revalidate?: number; tags?: string[] } }): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${env.base}/rest/v1/rpc/${fn}?${qs}`, { ...init, headers: { apikey: env.key, authorization: `Bearer ${env.key}` } });
  if (!res.ok) throw new Error(`${fn}: HTTP ${res.status}`); // throw: Next keeps the last good page
  return (await res.json()) as T;
}
const cached = () => ({ next: { revalidate: 3600, tags: [BLOG_NAV_TAG] } });

/** Every published post of this store in one language (null: both), newest first. Hidden posts and a switched-off blog
    are already left out by the database. */
export async function listCmsPosts(lang: BlogLang | null): Promise<CmsPost[]> {
  const env = blogEnv();
  if (!env) return [];
  const rows = await rpc<CmsPost[]>(env, 'blog_public_posts', lang ? { p_store_key: env.store, p_lang: lang } : { p_store_key: env.store }, cached());
  return Array.isArray(rows) ? rows.filter((r) => r && (r.lang === 'en' || r.lang === 'es') && typeof r.slug === 'string' && r.slug) : [];
}

/** One published post, or null. */
export async function getCmsPost(lang: BlogLang, slug: string): Promise<CmsPost | null> {
  const env = blogEnv();
  if (!env) return null;
  const rows = await rpc<CmsPost[]>(env, 'blog_public_post', { p_store_key: env.store, p_lang: lang, p_slug: slug }, cached());
  return (Array.isArray(rows) && rows[0]) || null;
}

/** Old URL → new URL (slug changes, unpublished posts). */
export async function getCmsRedirects(): Promise<CmsRedirect[]> {
  const env = blogEnv();
  if (!env) return [];
  const rows = await rpc<CmsRedirect[]>(env, 'blog_public_redirects', { p_store_key: env.store }, cached());
  return Array.isArray(rows) ? rows : [];
}

/** Hidden / in the menu / pinned, for every post on the site (repo posts included). */
export async function getVisibility(): Promise<Visibility[]> {
  const env = blogEnv();
  if (!env) return [];
  const rows = await rpc<Visibility[]>(env, 'blog_public_visibility', { p_store_key: env.store }, cached());
  return Array.isArray(rows) ? rows : [];
}

/** blog_enabled + nav_max_items; no row = the defaults (blog on, the site's own menu length). */
export async function getBlogSettings(): Promise<BlogSettings> {
  const env = blogEnv();
  if (!env) return DEFAULT_SETTINGS;
  const rows = await rpc<BlogSettings[]>(env, 'blog_public_store_settings', { p_store_key: env.store }, cached());
  const row = Array.isArray(rows) ? rows[0] : undefined;
  return row ? { blog_enabled: row.blog_enabled !== false, nav_max_items: typeof row.nav_max_items === 'number' ? row.nav_max_items : null } : DEFAULT_SETTINGS;
}

/** The DRAFT for a valid preview token (the database checks the token and its expiry again). Never cached. */
export async function getPreviewPost(token: string): Promise<CmsPost | null> {
  const env = blogEnv();
  if (!env) return null;
  const rows = await rpc<CmsPost[]>(env, 'blog_preview_post', { p_token: token }, { cache: 'no-store' });
  return (Array.isArray(rows) && rows[0]) || null;
}

/** Everything the layout, the index, the menu and the sitemap need, in one go (each read is cached and deduplicated). */
export type BlogState = { connected: boolean; settings: BlogSettings; vis: Visibility[]; cms: Record<BlogLang, CmsPost[]> };
export async function getBlogState(): Promise<BlogState> {
  if (!blogConnected()) return { connected: false, settings: DEFAULT_SETTINGS, vis: [], cms: { en: [], es: [] } };
  const [settings, vis, en, es] = await Promise.all([getBlogSettings(), getVisibility(), listCmsPosts('en'), listCmsPosts('es')]);
  return { connected: true, settings, vis, cms: settings.blog_enabled ? { en, es } : { en: [], es: [] } };
}
