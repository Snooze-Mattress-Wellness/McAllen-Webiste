/* The store. Used by the footer (address, map, social links) and the site-wide structured data (lib/schema.ts).
   scripts/relocate.mjs carries the same values for the generated GoHighLevel pages: change both together.
   Business name and NAP as the client wrote them for the SEO audit (October 2026): "Snooze Mattress + Wellness",
   7913 N 10th St, Suite 130, McAllen, TX 78504 · (956) 586-5646 · Mon–Sat 10 AM–7 PM, Sun 12–6 PM
   (scripts/brand-nap.mjs applies the same wording to the generated pages). No legal entity name is asserted anywhere:
   the registered name is NEEDS CLIENT INPUT. */
import type { BrandLocation } from './brand-pages/types';

export const LOCATION = {
  name: 'Snooze Mattress + Wellness',
  legalName: 'Snooze Mattress + Wellness', // confirmed by the client (October 22, 2026): the legal name is the display name
  street: '7913 N 10th St, Suite 130',
  city: 'McAllen',
  region: 'TX',
  postalCode: '78504',
  country: 'US',
  phone: '(956) 586-5646',
  phoneHref: 'tel:+19565865646',
  phoneIntl: '+1 956-586-5646',
  email: 'northmcallen@snoozemattresscompany.com',
  /* coordinates of the storefront (10th & Auburn): the pin of the Google Business Profile listing, resolved from the
     Place ID below (November 3, 2026) */
  geo: { latitude: 26.2746879, longitude: -98.2189774 },
  social: {
    facebook: 'https://www.facebook.com/SnoozeMattressNorthMcAllen', // the store's own page (client request, November 27, 2026)
    instagram: 'https://www.instagram.com/snoozemcallen',
    youtube: 'https://www.youtube.com/@SnoozeMcAllen',
    linkedin: 'https://www.linkedin.com/company/snooze-mattress-mcallen',
    tiktok: 'https://www.tiktok.com/@snoozemattress_rgv', // added November 27, 2026 (client request)
  },
  /* Google Maps: the query is the business name + the exact NAP, so the map and the directions link resolve to the
     store's own listing (SEO audit, October 2026 — section 6b; scripts/brand-nap.mjs writes the same URLs into the
     generated pages' location cards). */
  /* The store's Google Business Profile listing (Place ID supplied by the client, October 21, 2026): the top bar's
     address link and the footer's "Get Directions" / "Open Maps" links open it, the LocalBusiness schema lists it in
     sameAs and hasMap. The footer map embed keeps its business-name query. */
  placeId: 'ChIJBYBxOXChZYYR48f71GAS7YY',
  gbpUrl: 'https://www.google.com/maps/place/?q=place_id:ChIJBYBxOXChZYYR48f71GAS7YY',
  mapLink: 'https://www.google.com/maps/place/?q=place_id:ChIJBYBxOXChZYYR48f71GAS7YY',
  mapEmbed: 'https://www.google.com/maps?q=Snooze+Mattress+%2B+Wellness%2C+7913+N+10th+St%2C+Suite+130%2C+McAllen%2C+TX+78504&output=embed',
  /* the store's schema node (lib/schema.ts #store, SEO audit section 5a) */
  storefrontImage: '/assets/filesafe/ARD47WoZpqaZSQ9MSxLD/media/684480ff2c95c570cfc22e24.jpeg.webp', // the storefront photo of the location card
  priceRange: '$$',
  areaServed: ['McAllen', 'Edinburg', 'Mission', 'Pharr'],
  hours: {
    en: ['Mon–Sat 10 AM–7 PM', 'Sun 12–6 PM'],
    es: ['Lun–Sáb 10 AM–7 PM', 'Dom 12–6 PM'],
  },
  openingHours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '19:00' },
    { days: ['Sunday'], opens: '12:00', closes: '18:00' },
  ],
} as const;

/* ---------- Brand pages (/tempur-pedic, /beautyrest, /serta, /stearns-foster, /sealy; lib/brand-pages/) ----------
   The dev handoff's location config (section 4), in its field names, for this store. Every value is derived from
   LOCATION above (or is a route of this site), so the brand pages can never disagree with the header, footer and
   structured data. The package's config/locations/mcallen.json has the same values; where the two ever differ, this
   file wins. lib/brand-pages/site.ts adds the site's structured-data ids. */

/* "10:00" → { h: "10", ampm: "AM" }; "18:00" → { h: "6", ampm: "PM" } (minutes only when not :00) */
function clock(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return { h: `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}`, ampm: h < 12 ? 'AM' : 'PM' };
}
/** The opening hours as one sentence: "Monday to Saturday 10 AM to 7 PM and Sunday 12 to 6 PM" (AM/PM said once when
    both times share it, as the store's own wording does). */
export function hoursSentence(openingHours: readonly { days: readonly string[]; opens: string; closes: string }[]): string {
  return openingHours.map(({ days, opens, closes }) => {
    const d = days.length > 1 ? `${days[0]} to ${days[days.length - 1]}` : days[0];
    const o = clock(opens), c = clock(closes);
    return `${d} ${o.ampm === c.ampm ? `${o.h} to ${c.h} ${c.ampm}` : `${o.h} ${o.ampm} to ${c.h} ${c.ampm}`}`;
  }).join(' and ');
}

const L = LOCATION;
/* the towns served besides McAllen, each with its service-area page (/mattress-store-edinburg, -mission, -pharr) */
const NEARBY = L.areaServed.filter((t) => t !== L.city).map((name) => ({ name, path: `/mattress-store-${name.toLowerCase().replace(/\s+/g, '-')}` }));
const ADDRESS_LINE2 = `${L.city}, ${L.region} ${L.postalCode}`;
const LINKS = {
  home: '/',
  mattresses: '/mattresses',
  booking: '/booking',
  dream_mapping: '/dream-mapping',
  memory_foam: '/memory-foam-mattresses',
  cooling: '/cooling-mattresses',
  bases: '/adjustable-mattress-bases',
  pillows: '/pillows',
  contact: '/contact-us',
  financing: '/mattress-financing',
  clearance: '/clearance',
};

export const BRAND_PAGE_LOCATION = {
  /* The store's id in the promo feed: must match the Offer Calendar's Stores tab exactly ("mcallen"), or the store gets
     no vendor promotions. Other stores use hyphenated ids there (castle-rock, fort-collins, pueblo-west, el-paso,
     san-antonio), NOT the promo banner's STORE_KEYs. */
  store_id: 'mcallen',
  business_name: L.name,
  city: L.city,
  state: L.region,
  site_url: 'https://mcallen.snoozemattresscompany.com', // = lib/schema.ts SITE_URL (lib/brand-pages/site.ts checks)
  site_name: `${L.name} ${L.city}`, // "Snooze Mattress + Wellness McAllen"
  address_short: L.street.split(',')[0], // "7913 N 10th St" (the street without the suite; the answer sentence)
  address_line1: L.street,
  address_line2: ADDRESS_LINE2,
  hours_lines: L.hours.en,
  hours_sentence: hoursSentence(L.openingHours),
  phone_display: L.phone,
  phone_e164: L.phoneHref.replace(/^tel:/, ''),
  maps_url: L.mapLink,
  nearby: NEARBY,
  links: LINKS,
  /* The Sales page (/mattress-sales, lib/snooze/snooze-sales.js; package snooze-local-pages v4). local_intro is the
     McAllen entry of the package's config/sales/local-intros.json, verbatim (marked there "draft: store manager to
     confirm"). */
  timezone: 'America/Chicago',
  sales_path: '/mattress-sales',
  local_intro: "Snooze Mattress on North 10th Street serves the Rio Grande Valley, including Edinburg, Mission, Pharr and Weslaco. Hot Valley nights make the right fit and cooling matter, so start with free Dream Mapping and let a Sleep Coach match you to this month's best deal.",
  brand_pages: {
    'tempur-pedic': { page_path: '/tempur-pedic', asset_base: '/brands/tempur-pedic/' },
    beautyrest: { page_path: '/beautyrest', asset_base: '/brands/beautyrest/' },
    serta: { page_path: '/serta', asset_base: '/brands/serta/' },
    sealy: { page_path: '/sealy', asset_base: '/brands/sealy/' },
    'stearns-foster': { page_path: '/stearns-foster', asset_base: '/brands/stearns-foster/' },
    'copper-by-spring-air': { page_path: '/copper-by-spring-air', asset_base: '/brands/copper-by-spring-air/' },
    'king-koil': { page_path: '/king-koil', asset_base: '/brands/king-koil/' },
    'snooze-o-pedic': { page_path: '/snooze-o-pedic', asset_base: '/brands/snooze-o-pedic/' },
    bedgear: { page_path: '/bedgear', asset_base: '/brands/bedgear/' },
    helix: { page_path: '/helix', asset_base: '/brands/helix/' },
    'orion-sleep-system': { page_path: '/orion-sleep-system', asset_base: '/brands/orion-sleep-system/' },
  },
} satisfies Omit<BrandLocation, 'schema_ids' | 'site_icon'>;

/* The sister store (December 8, 2026 brief): Snooze Mattress + Wellness in Brownsville, built the way the Castle Rock
   site links Parker. Navigation only: the "Our Locations" dropdown in the header (and the mobile drawer) and the
   "Visit Our Sister Store" block in the footer link to its site; the structured data does not mention it (no sameAs,
   no relatedLink). The store data is the Brownsville site's own (repo Snooze-Mattress-Wellness/Brownsville-Webiste,
   main a3dacdc, lib/location.ts LOCATION), copied exactly. SISTER_STORE_URL is the ONE place for the link target:
   the Brownsville home page, in Spanish its /es home page (both 200 on December 8, 2026).
   scripts/audit-location.mjs knows these exact values, so they are not reported as conversion leftovers. */
export const SISTER_STORE_URL = { en: 'https://brownsville.snoozemattresscompany.com/', es: 'https://brownsville.snoozemattresscompany.com/es' } as const;
export const SISTER_STORE = {
  name: 'Snooze Mattress + Wellness',
  city: 'Brownsville',
  street: '3831 Frontage Rd, Suite 2',
  region: 'TX',
  postalCode: '78520',
  phone: '(956) 303-3666',
  phoneHref: 'tel:+19563033666',
  hours: {
    en: ['Mon–Sat 10 AM–7 PM', 'Sun 12–6 PM'],
    es: ['Lun–Sáb 10 AM–7 PM', 'Dom 12–6 PM'],
  },
  url: SISTER_STORE_URL,
} as const;
