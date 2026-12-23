/* The brand-page registry list: every brand page this site has or plans, with its menu name, path, menu order and
   whether it is live. Kept apart from the brand configs (registry.ts) so light code can read it: the header's
   "Our Brands" menu group, the footer, the language switch, the GA4 content group, llms.txt and /api/revalidate.

   live: true = the page is built and may be linked. TypeScript then requires the brand's config (registry.ts BRANDS)
   and its client parts (components/brand-pages/parts.ts), and a test requires the store's brand_pages entry, so nothing
   links a brand page that isn't built. Planned brands stay live: false (never linked). Adding Helix or Brooklyn
   Bedding later = one entry here, live: false until its page is built.

   logo: the brand's logo file under public/brands/logos/ (the Sales package's logo set, the same files the Offer
   Calendar feed names in brands[].logo_file), shown as a tile in the desktop Products menu's Brands column
   (components/SiteHeader.tsx; mega-menu brief, November 24, 2026). A live brand without one is shown as its name. */
import { BRAND_PAGE_LOCATION } from '../location.ts';

/** only_stores: brand.json's list for a brand sold at some stores only (the Orion Sleep System, December 23, 2026); no
    list = every store. Kept equal to the brand.json copy by a test. */
export type BrandListEntry = { key: string; name: string; path: string; order: number; live: boolean; logo?: string; only_stores?: readonly string[] };

export const BRAND_LIST = [
  { key: 'tempur-pedic', name: 'Tempur-Pedic', path: '/tempur-pedic', order: 1, live: true, logo: '/brands/logos/tempur-pedic.svg' },
  { key: 'beautyrest', name: 'Beautyrest', path: '/beautyrest', order: 2, live: true, logo: '/brands/logos/beautyrest.svg' },
  { key: 'serta', name: 'Serta', path: '/serta', order: 3, live: true, logo: '/brands/logos/serta.svg' },
  { key: 'sealy', name: 'Sealy', path: '/sealy', order: 4, live: true, logo: '/brands/logos/sealy.svg' },
  { key: 'stearns-foster', name: 'Stearns & Foster', path: '/stearns-foster', order: 5, live: true, logo: '/brands/logos/stearns-foster.svg' },
  { key: 'copper-by-spring-air', name: 'Copper by Spring Air', path: '/copper-by-spring-air', order: 6, live: true, logo: '/brands/logos/copper-by-spring-air.png' },
  { key: 'king-koil', name: 'King Koil', path: '/king-koil', order: 7, live: true, logo: '/brands/logos/king-koil.svg' },
  { key: 'snooze-o-pedic', name: 'Snooze-o-Pedic', path: '/snooze-o-pedic', order: 8, live: true, logo: '/brands/logos/snooze-o-pedic.png' },
  // pillows, sheets, protectors and comforters (no Bedgear mattresses here): the first brand page that isn't a mattress
  { key: 'bedgear', name: 'Bedgear', path: '/bedgear', order: 9, live: true, logo: '/brands/logos/bedgear.png' },
  // the Midnight Luxe, Twilight Luxe and Midnight Elite hybrids (Helix brief, December 21, 2026)
  { key: 'helix', name: 'Helix', path: '/helix', order: 10, live: true, logo: '/brands/logos/helix.svg' },
  // a Smart Cover + Control Tower, not a mattress; sold at seven stores (Orion brief, December 23, 2026)
  { key: 'orion-sleep-system', name: 'Orion Sleep System', path: '/orion-sleep-system', order: 11, live: true, logo: '/brands/logos/orion.svg', only_stores: ['mcallen', 'rockwall', 'san-antonio', 'albuquerque', 'chesterfield', 'indianapolis', 'troy'] },
] as const satisfies readonly BrandListEntry[];

type LiveEntry = Extract<(typeof BRAND_LIST)[number], { live: true }>;

/** A live (built) brand page's key: its folder name. */
export type BrandKey = LiveEntry['key'];

/** Whether a brand with this only_stores list is sold at a store (no list = everywhere). */
export const brandSoldAt = (onlyStores: readonly string[] | undefined, storeId: string): boolean => !onlyStores || onlyStores.includes(storeId);
const onlyStoresOf = (b: BrandListEntry | (typeof BRAND_LIST)[number]): readonly string[] | undefined => ('only_stores' in b ? b.only_stores : undefined);
/** Whether this site's store sells the brand: a brand that isn't is left out of every list below and its route 404s. */
export const brandSoldHere = (key: BrandKey): boolean => brandSoldAt(onlyStoresOf(BRAND_LIST.find((b) => b.key === key) as BrandListEntry), BRAND_PAGE_LOCATION.store_id);

/** The live brand pages this store sells, in menu order (the "Our Brands" group, the footer, llms.txt). */
export const LIVE_BRANDS: readonly LiveEntry[] = BRAND_LIST.filter((b): b is LiveEntry => b.live && brandSoldAt(onlyStoresOf(b), BRAND_PAGE_LOCATION.store_id)).sort((a, b) => a.order - b.order);
export const BRAND_KEYS: readonly BrandKey[] = LIVE_BRANDS.map((b) => b.key);
/** ['/tempur-pedic', '/beautyrest', '/serta', '/sealy', '/stearns-foster', '/copper-by-spring-air', '/king-koil', '/snooze-o-pedic', '/bedgear', '/helix', '/orion-sleep-system'] (here; a brand not sold at this store is left out) */
export const BRAND_PAGE_PATHS: readonly string[] = LIVE_BRANDS.map((b) => b.path);
/** Every listed brand page's path, live or planned, sold here or not (POST /api/revalidate accepts these; app/sitemap.ts
    skips the ones not in BRAND_PAGE_PATHS). */
export const ALL_BRAND_PATHS: readonly string[] = BRAND_LIST.map((b) => b.path);
