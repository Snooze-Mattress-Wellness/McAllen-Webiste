/* The blog's ONE post list (Blog Manager brief, December 19, 2026): the site's own posts (lib/blog-posts.ts, "repo
   posts") merged with the posts published in the Snooze Blog Manager (lib/blog-cms.ts), with the Blog Manager's
   hide/menu/on-off settings applied (lib/blog-rules.ts, content contract §10). The blog index, the BLOG ▾ dropdown
   (desktop + drawer, EN + ES), the related-posts block under every post, the language switcher and sitemap.xml all
   read it, so a post published, hidden, shown or unpublished in the Blog Manager changes all of them at once.
   - Same slug in the same language: the Blog Manager post wins.
   - A Blog Manager post's index section is its category (blog_public_posts.category, December 24, 2026; cmsCategory);
     without one it leads the index under "Latest articles".
   - Hidden posts (repo or Blog Manager) are in none of these; the blog switched off empties all of them.
   - The menu keeps the site's own short label and description line for its repo posts (lib/blog-nav.ts) and uses the
     title for Blog Manager posts; pinned first in the Blog Manager's order, then newest first; at most nav_max_items
     (null: SITE_MENU_DEFAULT, the six posts the dropdown listed on December 18, 2026).
   Pure functions of the state, so the tests run them without a network. */
import type { BlogState, CmsPost, BlogLang } from './blog-cms.ts';
import { blogMenu, isHidden, type MenuPost } from './blog-rules.ts';
import { BLOG_NAV, BLOG_NAV_ES } from './blog-nav.ts';
import { altBlogPath, postsFor, type BlogCategory, type BlogPost } from './blog-posts.ts';
import { BLOG_BYLINE_NAME } from './blog-author.ts';
import { isBlogImage } from './blog-md.ts';
export { BLOG_IMAGE_PREFIX, isBlogImage } from './blog-md.ts';

/** How many posts the BLOG ▾ dropdown lists when the Blog Manager sets no maximum (its count on December 18, 2026). */
export const SITE_MENU_DEFAULT = 6;

export type BlogImageRef = { src: string; alt: string; width: number; height: number };

/** One post as the index cards, the related block, the menu and the sitemap see it. */
export type BlogCard = {
  source: 'repo' | 'manager';
  lang: BlogLang;
  slug: string;
  /** the page's path: /blog/<slug> or /es/blog/<slug> */
  path: string;
  /** the same post's page in the other language, or null when there is none */
  altPath: string | null;
  postId?: string;
  title: string;
  excerpt: string;
  image: BlogImageRef | null;
  datePublished: string; // yyyy-mm-dd
  dateModified?: string; // yyyy-mm-dd, only when it differs from datePublished
  dateDisplay: string;
  readTime: string;
  byline: string; // the author's name as the byline shows it (after "By" / "Por")
  category?: BlogCategory;
  repo?: BlogPost;
  cms?: CmsPost;
};

const BY_LANG = { en: 'en-US', es: 'es-US' } as const;
/** "December 18, 2026" / "18 de diciembre de 2026" from yyyy-mm-dd (UTC, so the day never shifts): the repo posts' format */
export const longDate = (iso: string, lang: BlogLang) => new Intl.DateTimeFormat(BY_LANG[lang], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
/** "6 min read" / "6 min de lectura": the repo posts' wording */
export const readTimeLabel = (minutes: number | null | undefined, lang: BlogLang) => `${Math.max(1, Math.round(minutes || 1))} ${lang === 'es' ? 'min de lectura' : 'min read'}`;

const ownPath = (lang: BlogLang, slug: string) => `${lang === 'es' ? '/es' : ''}/blog/${slug}`;
const otherLang = (lang: BlogLang): BlogLang => (lang === 'es' ? 'en' : 'es');


export function repoCard(post: BlogPost, lang: BlogLang): BlogCard {
  const other = altBlogPath(post); // English-style path of the other language's post
  return {
    source: 'repo', lang, slug: post.slug, path: ownPath(lang, post.slug),
    altPath: lang === 'en' ? `/es${other}` : other,
    title: post.title, excerpt: post.excerpt, image: post.featured,
    datePublished: post.datePublished, ...(post.dateModified ? { dateModified: post.dateModified } : {}),
    dateDisplay: post.dateDisplay, readTime: post.readTime, byline: BLOG_BYLINE_NAME[lang], category: post.category, repo: post,
  };
}

/** The index section of a Blog Manager post (its `category` column): one of the site's three categories by key
    (choosing | problems | dreamMapping), matched without case, spaces or punctuation; anything else, null or a missing
    column = none (the post leads the index under "Latest articles"). */
const CATEGORY_KEYS: Record<string, BlogCategory> = { choosing: 'choosing', problems: 'problems', dreammapping: 'dreamMapping' };
export function cmsCategory(value: unknown): BlogCategory | undefined {
  if (typeof value !== 'string') return undefined;
  return CATEGORY_KEYS[value.toLowerCase().replace(/[^a-z]/g, '')];
}

/** category: the repo post's section when the Blog Manager post replaces one (same slug); otherwise the row's own */
export function cmsCard(row: CmsPost, category?: BlogCategory): BlogCard {
  const lang = row.lang;
  const cat = category ?? cmsCategory(row.category);
  const published = String(row.published_date || row.published_at || '').slice(0, 10);
  const modified = String(row.modified_date || row.modified_at || '').slice(0, 10);
  const image = isBlogImage(row.image_url) && row.image_width && row.image_height
    ? { src: row.image_url, alt: row.image_alt || '', width: row.image_width, height: row.image_height } : null;
  return {
    source: 'manager', lang, slug: row.slug, path: ownPath(lang, row.slug),
    altPath: row.alt_slug ? ownPath(otherLang(lang), row.alt_slug) : null,
    postId: row.post_id, title: row.title, excerpt: row.excerpt || '', image,
    datePublished: published, ...(modified && modified !== published ? { dateModified: modified } : {}),
    dateDisplay: published ? longDate(published, lang) : '', readTime: readTimeLabel(row.read_minutes, lang),
    byline: row.author_name || BLOG_BYLINE_NAME[lang], ...(cat ? { category: cat } : {}), cms: row,
  };
}

/* newest first; the same day keeps the list's order (Array.prototype.sort is stable): with no Blog Manager post this is
   exactly the order lib/blog-posts.ts relatedPosts gave */
const newestFirst = (a: BlogCard, b: BlogCard) => (a.datePublished === b.datePublished ? 0 : a.datePublished < b.datePublished ? 1 : -1);

/** Every live post in one language, in list order: the Blog Manager posts (newest first, as the database gives them),
    then the repo posts that aren't hidden, in lib/blog-posts.ts order (the order the index and the sitemap always used). */
export function blogPostsInOrder(lang: BlogLang, state: Pick<BlogState, 'settings' | 'vis' | 'cms'>): BlogCard[] {
  if (!state.settings.blog_enabled) return [];
  const repo = postsFor(lang).filter((p) => !isHidden(state.vis, { lang, slug: p.slug }));
  const cms = state.cms[lang] || [];
  const taken = new Set(cms.map((r) => r.slug));
  const repoBySlug = new Map(postsFor(lang).map((p) => [p.slug, p]));
  return [
    ...cms.map((r) => cmsCard(r, repoBySlug.get(r.slug)?.category)),
    ...repo.filter((p) => !taken.has(p.slug)).map((p) => repoCard(p, lang)),
  ];
}

/** Every live post in one language, newest first. */
export const blogPosts = (lang: BlogLang, state: Pick<BlogState, 'settings' | 'vis' | 'cms'>): BlogCard[] => blogPostsInOrder(lang, state).sort(newestFirst);

/** The three newest other posts (the related block under a post). */
export const relatedCards = (cards: BlogCard[], slug: string) => cards.filter((c) => c.slug !== slug).slice(0, 3);

export type BlogMenuItem = { label: string; href: string; desc?: string };
export type BlogNavData = { enabled: boolean; items: BlogMenuItem[] };

/** The BLOG ▾ dropdown in one language. Hrefs are English-style (/blog/<slug in that language>): the header
    localizes them, as it does for the fixed list (lib/blog-nav.ts). */
export function blogNavData(lang: BlogLang, state: Pick<BlogState, 'connected' | 'settings' | 'vis' | 'cms'>): BlogNavData {
  if (!state.settings.blog_enabled) return { enabled: false, items: [] };
  const own = lang === 'es' ? BLOG_NAV_ES : BLOG_NAV;
  // not connected to the Blog Manager (no settings): the site's own fixed list, exactly as before
  if (!state.connected) return { enabled: true, items: own.map((n) => ({ label: n.label, href: n.href, desc: n.blurb })) };
  type Candidate = MenuPost & { item: BlogMenuItem };
  const candidates: Candidate[] = blogPosts(lang, state).map((c) => {
    const href = `/blog/${c.slug}`;
    const fixed = c.source === 'repo' ? own.find((n) => n.href === href) : undefined;
    const item: BlogMenuItem = fixed ? { label: fixed.label, href, desc: fixed.blurb } : { label: c.title, href };
    return { lang, slug: c.slug, ...(c.postId ? { postId: c.postId } : {}), title: item.label, date: c.datePublished, path: c.path, item };
  });
  return { enabled: true, items: blogMenu(candidates, state.vis, state.settings, SITE_MENU_DEFAULT).map((c) => c.item) };
}

/** The language switcher's targets for Blog Manager posts (their slugs aren't in lib/blog-slugs.ts): each post page →
    its page in the other language, or that language's blog index when the post has no version there. */
export function blogAltPaths(state: Pick<BlogState, 'settings' | 'cms'>): Record<string, string> {
  const out: Record<string, string> = {};
  if (!state.settings.blog_enabled) return out;
  for (const lang of ['en', 'es'] as const) {
    for (const r of state.cms[lang] || []) out[ownPath(lang, r.slug)] = r.alt_slug ? ownPath(otherLang(lang), r.alt_slug) : otherLang(lang) === 'es' ? '/es/blog' : '/blog';
  }
  return out;
}

/** A post page's hreflang set (canonical is the page itself): both languages when the other one exists, x-default
    the English page; the same set the sitemap lists for it. */
export function postLanguages(card: Pick<BlogCard, 'lang' | 'path' | 'altPath'>): Record<string, string> {
  const en = card.lang === 'en' ? card.path : card.altPath;
  const es = card.lang === 'es' ? card.path : card.altPath;
  return { ...(en ? { 'en-US': en } : {}), ...(es ? { 'es-US': es } : {}), ...(en ? { 'x-default': en } : {}) };
}
