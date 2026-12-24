/* The Shop tab's location cookie (Phase 1, December 2026): snooze_loc=<SHOP_STORE_ID> on every page response when
   SHOP_ENABLED is true, set by the server so Safari keeps it for its full 400 days (a script-set cookie would last 7).
   The main store's theme snippet reads it to credit a later purchase there to this store; the cookie is therefore NOT
   HttpOnly (@snooze-mattress-wellness/shop, src/middleware.ts; its attributes are pinned by that package's tests and by
   tests/shop.test.ts here). With SHOP_ENABLED false no cookie is set and every shop path (/shop, /es/shop and under
   them) is rewritten to a route that does not exist, so the site answers a real 404 (the ISR overview would otherwise
   answer 200 with the 404 content); every other page passes through untouched.
   The three variables are read as static process.env.NAME members on purpose: Next's Edge runtime gives middleware
   only the variables it finds referenced that way at build time.
   First of all it answers the previous site's addresses and renamed blog posts with one permanent redirect to the
   final URL, in any letter case (lib/legacy-redirects.ts).
   Then the Snooze Blog Manager's hide / blog-off rules (December 19, 2026; content contract §10): a hidden post's URL
   answers 307 to /blog (Spanish: /es/blog), and while the blog is switched off /blog, /es/blog and every post answer
   307 to the home page (/ or /es), both with X-Robots-Tag: noindex, so showing the post or the blog again brings the
   same URLs straight back. A post marked noindex (contract c7622d2 §10) is served as usual with X-Robots-Tag: noindex
   added here (its page metadata carries the meta robots tag). A post URL the Blog Manager lists in blog_public_redirects
   (a changed slug, an unpublished or deleted post) answers 301 to its target (December 24, 2026; the post pages keep a
   308 for a request this memo missed). The settings are read from Supabase (the three read-only functions, anon key) at most once a
   minute per instance; if Supabase can't be reached the last answer is used, or nothing changes. Only blog paths
   trigger the read. With the Blog Manager settings unset this step does nothing.
   Matcher: page requests only. Static files (anything with an extension), Next's own assets, the API routes, the
   converted assets and the GHL stub never run it. */
import { NextResponse, type NextRequest } from 'next/server';
import { shopMiddleware } from '@snooze-mattress-wellness/shop/middleware';
import { legacyRedirect } from './lib/legacy-redirects';
import { blogMovedTo, blogNoindexFor, blogRedirectFor, blogRequest, DEFAULT_SETTINGS, type BlogRedirectRow, type BlogSettings, type Visibility } from './lib/blog-rules';

let memo: { at: number; vis: Visibility[]; settings: BlogSettings; redirects: BlogRedirectRow[] } | null = null;
async function blogState() {
  const base = (process.env.BLOG_SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.BLOG_SUPABASE_ANON_KEY || '';
  const store = process.env.BLOG_STORE_KEY || '';
  if (!base || !key || !store) return null;
  if (memo && Date.now() - memo.at < 60_000) return memo;
  const read = async <T,>(fn: string): Promise<T> => {
    const res = await fetch(`${base}/rest/v1/rpc/${fn}?p_store_key=${encodeURIComponent(store)}`, { headers: { apikey: key, authorization: `Bearer ${key}` }, cache: 'no-store', signal: AbortSignal.timeout(2500) });
    if (!res.ok) throw new Error(`${fn}: HTTP ${res.status}`);
    return (await res.json()) as T;
  };
  const [vis, settings, redirects] = await Promise.all([read<Visibility[]>('blog_public_visibility'), read<BlogSettings[]>('blog_public_store_settings'), read<BlogRedirectRow[]>('blog_public_redirects')]);
  const row = Array.isArray(settings) ? settings[0] : undefined;
  memo = { at: Date.now(), vis: Array.isArray(vis) ? vis : [], settings: row ? { blog_enabled: row.blog_enabled !== false, nav_max_items: row.nav_max_items ?? null } : DEFAULT_SETTINGS, redirects: Array.isArray(redirects) ? redirects : [] };
  return memo;
}

export async function middleware(request: NextRequest) {
  const { pathname, search, origin } = request.nextUrl;
  const moved = legacyRedirect(pathname);
  if (moved) return NextResponse.redirect(new URL(`${moved}${search}`, origin), 308);
  let noindex = false;
  if (blogRequest(pathname)) {
    const st = await blogState().catch(() => memo); // Supabase unreachable: the last answer, or change nothing
    if (st) {
      // a gone post URL (blog_public_redirects): permanent; unless the whole blog is off, when everything 307s home below
      const gone = st.settings.blog_enabled ? blogMovedTo(pathname, st.redirects) : null;
      if (gone) return NextResponse.redirect(new URL(gone, origin), 301);
      const to = blogRedirectFor(pathname, st.vis, st.settings);
      if (to) {
        const res = NextResponse.redirect(new URL(to, origin), 307);
        res.headers.set('X-Robots-Tag', 'noindex');
        return res;
      }
      noindex = blogNoindexFor(pathname, st.vis, st.settings);
    }
  }
  const res = shopMiddleware(request, {
    SHOP_ENABLED: process.env.SHOP_ENABLED,
    SHOP_STORE_ID: process.env.SHOP_STORE_ID,
    SHOP_COOKIE_DOMAIN: process.env.SHOP_COOKIE_DOMAIN,
  });
  if (noindex) res.headers.set('X-Robots-Tag', 'noindex'); // a post marked noindex in the Blog Manager: served, not indexed
  return res;
}

export const config = {
  matcher: ['/((?!api/|_next/|assets/|brands/|ghl-stub|.*\\..*).*)'],
};
