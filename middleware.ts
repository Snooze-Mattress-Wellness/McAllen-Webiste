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
   Matcher: page requests only. Static files (anything with an extension), Next's own assets, the API routes, the
   converted assets and the GHL stub never run it. */
import { NextResponse, type NextRequest } from 'next/server';
import { shopMiddleware } from '@snooze-mattress-wellness/shop/middleware';
import { legacyRedirect } from './lib/legacy-redirects';

export function middleware(request: NextRequest) {
  const { pathname, search, origin } = request.nextUrl;
  const moved = legacyRedirect(pathname);
  if (moved) return NextResponse.redirect(new URL(`${moved}${search}`, origin), 308);
  return shopMiddleware(request, {
    SHOP_ENABLED: process.env.SHOP_ENABLED,
    SHOP_STORE_ID: process.env.SHOP_STORE_ID,
    SHOP_COOKIE_DOMAIN: process.env.SHOP_COOKIE_DOMAIN,
  });
}

export const config = {
  matcher: ['/((?!api/|_next/|assets/|brands/|ghl-stub|.*\\..*).*)'],
};
