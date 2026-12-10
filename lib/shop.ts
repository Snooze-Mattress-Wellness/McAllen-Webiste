/* The Shop tab (Phase 1, December 2026): the one configured instance of @snooze-mattress-wellness/shop for this site.
   Every shop route file, the two API routes, the root layouts (header, footer, offers bar) and the sitemap read it.
   The switch is the SHOP_ENABLED environment variable of the Vercel project (Preview: true; Production: false until
   Travis approves): with it off nothing renders, the routes are 404s, no nav item, no cookie. The store's details come
   from the Shopify master list by SHOP_STORE_ID (tx-mcallen); the fallback below is this site's own location config,
   used only if the master list can't be read. Server only: client components get `shop.enabled` as a prop. */
import { createShop } from '@snooze-mattress-wellness/shop';
import { SITE } from '@/components/site-config';
import { LOCATION } from '@/lib/location';
import { SITE_URL } from '@/lib/schema';

export const shop = createShop({
  siteUrl: SITE_URL,
  storeFallback: {
    name: LOCATION.city,
    addressLines: [LOCATION.street, `${LOCATION.city}, ${LOCATION.region} ${LOCATION.postalCode}`],
    phone: LOCATION.phone,
    phoneHref: LOCATION.phoneHref,
    hours: [...LOCATION.hours.en],
    bookingUrl: `${SITE_URL}/booking`,
    storePageUrl: `${SITE_URL}/`,
    state: LOCATION.region,
    latitude: LOCATION.geo.latitude,
    longitude: LOCATION.geo.longitude,
  },
  bookingPath: '/booking',
  // the grid's Sleep Fit Quiz card (Travis's review, December 10, 2026, item 6) links to this site's quiz page
  quizPath: '/sleep-quiz',
  // the same tab icon and share image as the rest of the site
  icon: '/assets/filesafe/qR8peonBlnjGI3ZuLHQP/media/695b9e7d17768458ae206a19.png',
  ogImage: '/assets/filesafe/BljrSmLCnm4gF9LpsTRZ/media/6a90ca4e747464c6b3a3be10.png.webp',
  // the /shop hero photo (mockup: a Sleep Coach with a customer): the Dream Mapping feature photo the header menu uses
  heroImage: { src: SITE.featureImage, alt: 'Snooze Sleep Coaches fitting a customer on a mattress in the McAllen showroom', width: 640, height: 427 },
});

export const SHOP_ENABLED = shop.enabled;
