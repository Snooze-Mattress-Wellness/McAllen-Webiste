/* The home banner's click event (the Orion brief, December 23, 2026; ORION.md "Website banner": select_promotion with
   promotion_id "orion-banner" and brand "Orion Sleep System"). The banner manager's embed renders each slide as
   <a href=link><picture>…</a> inside a Shadow DOM and pushes no event of its own, so the site pushes one when a slide
   link is clicked (components/PromoBanner.tsx). promotion_id: the Orion banner's fixed id; any other linked banner
   reports a slug of its alt text, so GA4 can tell the banners apart without a code change. Pure: tested by node:test. */
export type BannerClickEvent = {
  event: 'select_promotion';
  promotion_id: string;
  promotion_name: string;
  creative_slot: 'home_banner';
  link_url: string;
  brand?: string;
};

const PROMOTIONS: Record<string, { promotion_id: string; brand: string }> = {
  '/orion-sleep-system': { promotion_id: 'orion-banner', brand: 'Orion Sleep System' },
};

/** "End Year Sale" → "end-year-sale" */
export const slugOf = (text: string) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'banner';

/** The event for a click on a banner slide that links `href` (a path or URL) and shows `alt`; null when there is no link. */
export function bannerClickEvent(href: string | null | undefined, alt: string | null | undefined): BannerClickEvent | null {
  if (!href) return null;
  let path = href;
  try { path = new URL(href, 'https://mcallen.snoozemattresscompany.com').pathname.replace(/\/+$/, '') || '/'; } catch { /* keep the raw href */ }
  const known = PROMOTIONS[path];
  return { event: 'select_promotion', promotion_id: known?.promotion_id ?? slugOf(alt || path), promotion_name: alt || '', creative_slot: 'home_banner', link_url: href, ...(known ? { brand: known.brand } : {}) };
}
