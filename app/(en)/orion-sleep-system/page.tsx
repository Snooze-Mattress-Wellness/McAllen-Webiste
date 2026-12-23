// Orion Sleep System brand page (/orion-sleep-system), in the (en) route group so it renders inside the English header,
// ticker and footer. The brand-page module renders the package's brands/orion-sleep-system/template.html (a Smart
// Cover and Control Tower that cool or warm each side of the bed; not a mattress: the visit and why-buy sections are
// Orion's own, the template fills the store's details itself and carries its own H1) with the shared promo slot and
// FAQ, for this store (lib/brand-pages/site.ts), with the offers from the promo feed (vendor "Orion"; none yet: the
// promo slot stays empty). Sold at seven stores only (brand.json only_stores): on a site whose store isn't listed the
// route answers 404 and the brand list leaves the brand out of the menu, footer, carousel, sitemap and llms.txt.
// English only: /es/orion-sleep-system 308s here (next.config.ts).
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BrandPage } from '@/components/brand-pages/BrandPage';
import { PageSchema } from '@/components/PageSchema';
import { BRANDS } from '@/lib/brand-pages/registry';
import { brandSoldHere } from '@/lib/brand-pages/brand-list';
import { brandPageMetadata } from '@/lib/brand-pages/metadata';
import { getPromoFeed } from '@/lib/snooze/feed';
import { BRAND_LOCATION } from '@/lib/brand-pages/site';

/* Static, regenerated at most hourly (ISR), like /tempur-pedic: the offers follow the Offer Calendar feed within about
   an hour and POST /api/revalidate refreshes it at once. If the feed can't be read, getPromoFeed() throws: the build
   fails, and a regeneration fails so ISR keeps serving the last good page. */
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return brandSoldHere('orion-sleep-system') ? brandPageMetadata(BRANDS['orion-sleep-system'], BRAND_LOCATION) : {};
}

export default async function OrionSleepSystemPage() {
  if (!brandSoldHere('orion-sleep-system')) notFound();
  const feed = await getPromoFeed();
  return (
    <BrandPage
      brand="orion-sleep-system"
      location={BRAND_LOCATION}
      feed={feed}
      // the page's one JSON-LD graph (site nodes + WebPage, BreadcrumbList, FAQPage)
      renderSchema={(items) => <PageSchema items={items} locale="en" />}
    />
  );
}
