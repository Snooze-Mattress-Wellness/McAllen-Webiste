/* The language strip and the header with the Blog Manager's posts in them: the BLOG ▾ dropdown (desktop + drawer) and
   the language switch's blog pairs read the merged repo + Blog Manager list with its hide / menu / blog-off settings
   (lib/blog-list.ts; cached reads tagged "blog-list", refreshed by app/api/blog-revalidate).
   The wait for that list sits here, inside these two pieces, and not in the root layouts: an async layout holds back its
   own <head> links (preconnects, the banner's image preloads) until the read is back, and React then writes them after
   the page's title and meta tags. Waiting here keeps every page's <head> in the same order as before. One read per
   request (React cache), shared by both pieces. */
import { cache } from 'react';
import { TopBar } from '@/components/TopBar';
import { SiteHeader } from '@/components/SiteHeader';
import { getBlogState } from '@/lib/blog-cms';
import { blogAltPaths, blogNavData } from '@/lib/blog-list';
import type { Locale } from '@/lib/i18n';

const blogState = cache(getBlogState);

export async function BlogTopBar({ locale }: { locale: Locale }) {
  const state = await blogState();
  return <TopBar locale={locale} blogAlt={blogAltPaths(state)} />;
}

export async function BlogSiteHeader({ locale, shop }: { locale: Locale; shop: boolean }) {
  const state = await blogState();
  return <SiteHeader locale={locale} shop={shop} blog={blogNavData(locale, state)} blogAlt={blogAltPaths(state)} />;
}
