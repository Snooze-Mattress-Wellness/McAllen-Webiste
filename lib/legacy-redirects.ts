/* Old URLs of the previous (GoHighLevel) site and renamed blog posts → the page they are today, as ONE permanent
   redirect straight to the final URL, whatever the letter case (blog SEO plan, section "Site-level fixes" 1, December
   17, 2026). Applied by middleware.ts.
   Why here and not in vercel.json: Vercel matches those sources case-sensitively (/post/Pressure-Map-For-Sleep and
   /MyBlog were 404s), and its rules could chain (/main-page-sp → /es/main-page → /es). legacyRedirect() resolves the
   whole chain before it answers. Pure and import-free apart from the slug registry: edge runtime and unit tests. */
import { BLOG_SLUGS, OLD_BLOG_SLUGS, blogPath } from './blog-slugs.ts';

/** exact old paths, lower case → final path */
const EXACT: Record<string, string> = {
  '/home-page': '/', '/main-page': '/', '/home-': '/',
  '/es/home-page': '/es', '/es/main-page': '/es', '/es/home-': '/es',
  '/main-page-sp': '/es', '/home-page-sp': '/es',
  '/myblog': '/blog', '/es/myblog': '/es/blog',
  '/terms-conditions': '/terms-conditions-page', '/es/terms-conditions': '/es/terms-conditions-page',
  // English-only page: its Spanish URL already redirects there (next.config.ts)
  '/es/mattress-sales': '/mattress-sales',
};
/** addresses that were opt-in / thank-you steps: no page here and none wanted, so they stay plain 404s (never indexed) */
const GONE = new Set(['/optin', '/optin-141009', '/thank/you-1469']);

function step(p: string): string | null {
  if (GONE.has(p)) return null;
  if (EXACT[p]) return EXACT[p];
  // the old blog's author and category lists
  let m = p.match(/^(\/es)?\/myblog\/(?:author|category)(?:\/.*)?$/);
  if (m) return `${m[1] || ''}/blog`;
  // a post's old address (/post/<slug>) or a renamed post's old slug (/blog/<old slug>)
  m = p.match(/^(\/es)?\/(post|blog)\/([^/]+)$/);
  if (m) {
    const locale = m[1] ? 'es' : 'en';
    const key = OLD_BLOG_SLUGS[locale][m[3]];
    if (key) return blogPath(key, locale);
    if (m[2] === 'post') return `${m[1] || ''}/blog/${m[3]}`;
    return null;
  }
  // the builder's numbered copies: /home--6581 → home, /massage-chairs-402809 → /massage-chairs
  m = p.match(/^(\/es)?\/home-(-?\d{1,8})$/);
  if (m) return m[1] || '/';
  m = p.match(/^(\/es)?\/([^/]+)-\d{4,6}$/);
  if (m) return `${m[1] || ''}/${m[2]}`;
  // the builder's Spanish copies: /<page>-sp → /es/<page>
  m = p.match(/^(?:\/es)?\/([^/]+)-sp$/);
  if (m) return `/es/${m[1]}`;
  return null;
}

/** The final path an old URL redirects to, or null when the path is not an old one. */
export function legacyRedirect(pathname: string): string | null {
  const start = (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname).toLowerCase() || '/';
  let path = start;
  for (let i = 0; i < 5; i++) {
    const next = step(path);
    if (!next || next === path) break;
    path = next;
  }
  return path === start ? null : path;
}

export const CURRENT_BLOG_PATHS: readonly string[] = (Object.keys(BLOG_SLUGS) as (keyof typeof BLOG_SLUGS)[]).flatMap((k) => [blogPath(k, 'en'), blogPath(k, 'es')]);
