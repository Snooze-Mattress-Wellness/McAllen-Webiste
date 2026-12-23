/* Brand pages (/tempur-pedic, /beautyrest; more to follow): the types every part of the module shares.
   The module is self-contained: lib/brand-pages/ (data, logic) and components/brand-pages/ (rendering) import nothing
   from the rest of the site except through lib/brand-pages/site.ts, the one adapter that reads this site's location
   data. Written so the two folders could later move into a package that every store site installs. */

/** A live brand page's key: its folder name (lib/brand-pages/brand-list.ts). */
import type { BrandKey } from './brand-list.ts';
export type { BrandKey };

/** Text with links in it: the visible FAQ renders the links, the FAQPage JSON-LD takes the plain text. */
export type Segment = string | { text: string; href: string };

/** One FAQ entry as the location config writes it: the answer is plain text; each link names a piece of that text
    (its first occurrence after the previous link) and where it points. */
export type FaqLink = { text: string; href: string };
export type FaqEntry = { question: string; answer: string; links?: readonly FaqLink[] };

/** The store-specific values a brand page needs (the dev handoff, section 4), in the handoff's field names. */
export type BrandLocation = {
  /** must equal the store's id in the promo feed (the Offer Calendar's Stores tab) */
  store_id: string;
  /** the business name the copy uses ("Snooze Mattress + Wellness") */
  business_name: string;
  city: string;
  state: string;
  site_url: string;
  /** Open Graph site name */
  site_name: string;
  /** the street address without the suite ("7913 N 10th St"), for the plain-answer sentence */
  address_short: string;
  address_line1: string;
  address_line2: string;
  hours_lines: readonly string[];
  hours_sentence: string;
  phone_display: string;
  phone_e164: string;
  maps_url: string;
  /** neighbouring towns with their service-area pages; empty hides the "Serving" row and its FAQ */
  nearby: readonly { name: string; path: string }[];
  links: {
    home: string;
    mattresses: string;
    booking: string;
    dream_mapping: string;
    memory_foam: string;
    cooling: string;
    bases: string;
    pillows: string;
    contact: string;
    financing: string;
    clearance: string;
  };
  /** the store's IANA time zone (which day it is for dated offers) */
  timezone: string;
  /** the Sales page path */
  sales_path: string;
  /** the Sales page's local introduction */
  local_intro: string;
  /** per brand page: its path and asset folder, and any local questions this store adds to the brand's FAQ */
  brand_pages: Partial<Record<BrandKey, { page_path: string; asset_base: string; extra_faq?: readonly FaqEntry[] }>>;
  /** the site's structured-data node ids (publisher, website, the store's LocalBusiness) */
  schema_ids: { organization: string; website: string; store: string };
  /** the site's tab icon (metadata icons) */
  site_icon?: string;
};

/* ---------- the promo feed (the JSON the Offer Calendar's Apps Script publishes; dev handoff, section 5) ---------- */
export type FeedStore = { city: string; brands: string[] };
/** fine_print: an item's own disclosure (the shared promo code shows the items' fine print when the block has none) */
export type PromotionItem = { id?: string; text: string; start: string; end: string; fine_print?: string };
export type Promotion = {
  block: string;
  vendor: string;
  event: string;
  start: string;
  end: string;
  headline: string;
  fine_print?: string;
  image?: string;
  /** empty = every store that carries the vendor */
  stores?: string[];
  items: PromotionItem[];
};
export type AlwaysOnOffer = {
  id?: string;
  title: string;
  body: string;
  fine_print?: string;
  /** empty = every store */
  stores?: string[];
  faq?: { q: string; a: string } | null;
};
export type PromoFeed = {
  version: number;
  generated_at?: string;
  source?: string;
  stores: Record<string, FeedStore>;
  promotions: Promotion[];
  always_on: AlwaysOnOffer[];
};

/* ---------- a brand: the package's brand.json (unchanged) + this site's settings for it ---------- */
export type PromoImage = { file: string; w: number; h: number; alt: string };

/** brands/<slug>/brand.json of the package (snooze-local-pages v4), exactly as delivered. */
export type BrandJson = {
  slug: string;
  name: string;
  /** the brand name exactly as the feed writes it (promotions[].vendor, stores[].brands) */
  vendor: string;
  page_path: string;
  title: string;
  h1: string;
  description: string;
  og_description: string;
  carries: string;
  visit_intro: string;
  try_items: string;
  fit_tail: string;
  faq_right_for_me: string;
  font_url: string;
  styles: string[];
  scripts: string[];
  preload_images?: { href: string; media: string }[];
  promo_images?: Record<string, PromoImage>;
  /* Optional wording overrides (the Bedgear package, December 8, 2026: tools/build-page.mjs "optional wording
     overrides", BEDGEAR.md "Shared change"), for brands that aren't mattresses. Every field is optional; when it is
     missing the page is exactly what the mattress brands had before. {brand} = the brand name, {city} = the store's. */
  /** FAQ 1 question (default "Where can I try a {brand} mattress in {city}?") */
  faq_where_q?: string;
  /** FAQ 2 question (default "Which {brand} mattress is right for me?") */
  faq_right_q?: string;
  /** FAQ 1 answer's last sentence; {phone} = the store's phone, linked (default "Floor models vary, so call {phone} to
      check which {brand} models are on display.") */
  availability_faq?: string;
  /** the visit card's fine print (default "Floor models vary. Call ahead to check which {brand} models are on display.") */
  availability_note?: string;
  /** the visit paragraph's verb (default "lie down on") */
  try_verb?: string;
  /** the visit paragraph's "helps you find the …" (default "{brand}") */
  fit_name?: string;
  /** the Why Buy lead (default "{brand} makes great mattresses, but the right one still depends on your body. …") */
  why_lead?: string;
  /** the BreadcrumbList's level 2: its name and which store link it points at (default Mattresses, links.mattresses) */
  breadcrumb?: { name: string; link: keyof BrandLocation['links'] };
  /** the feed FAQs' "{brand} mattresses" → "{brand} <product_plural>" (default: unchanged) */
  product_plural?: string;
  /** always-on offer ids this brand page leaves out: the Why Buy tiles, their FAQs and the tiles div's
      data-snz-exclude (default [] = every always-on offer) */
  hide_always_on?: string[];
  /* Optional options (the Orion package, December 22, 2026: tools/build-page.mjs "only_stores" and "extraFaq", ORION.md
     "Shared change"). Both optional; a brand that sets neither renders exactly as before. */
  /** the store_ids that sell this brand (default: every store). A site whose store isn't listed answers 404 for the
      route and leaves the brand out of its menu, footer, home brand carousel, sitemap and llms.txt */
  only_stores?: string[];
  /** the brand's own FAQ entries: "after_brand" (default) right after the two brand questions, "after_offers" after the
      feed's offer questions and before the nearby-towns question; {brand} and {city} are filled; in the visible FAQ and
      the FAQPage JSON-LD like every other question */
  extra_faq?: { q: string; a: string; position?: 'after_brand' | 'after_offers' }[];
};

/** How this site renders a brand: what brand.json doesn't say. */
export type BrandSite = {
  /** the class the template's outer wrapper carries (its vendor CSS is scoped to it) */
  wrapper_class: string;
  /** GA4 creative_slot of the promo block */
  promo_slot: string;
  /** load the brand's own browser scripts once per document (a script that attaches to the document and guards a
      second run, the Orion Sleep System's js/orion.js) instead of running them again on every mount */
  scripts_once?: boolean;
  /** dataLayer events (components/brand-pages/BrandTracking.tsx): what counts as a CTA, and the section each CTA
      reports (the first entry whose selector contains the CTA wins) */
  tracking: {
    cta_selector: string;
    cta_sections: readonly (readonly [section: string, selector: string])[];
    /** the events' brand value (default: brand.json vendor, the feed's spelling; the Orion Sleep System reports its full
        name, ORION.md step 9) */
    brand?: string;
  };
  /** a brand.json styles entry -> the file this site serves instead (e.g. our scoped Swiper CSS) */
  style_paths?: Readonly<Record<string, string>>;
  /** this site's own stylesheets for the brand, loaded right after brand.json's styles on that route only: containment
      for a vendor rule that reaches outside the wrapper (the vendor files stay unchanged) */
  site_styles?: readonly string[];
};

export type BrandConfig = {
  key: BrandKey;
  /** brand.json as delivered */
  json: BrandJson;
  /** template.html as delivered (the vendor body with the five tokens) */
  template: string;
  site: BrandSite;
};
