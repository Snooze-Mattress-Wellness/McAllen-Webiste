/* The blog's slugs: the ONE place where a post's English and Spanish URLs are paired (December 17, 2026). The post data
   (slug / altSlug, hence the pages, canonicals, hreflang tags and the sitemap), the EN | ES switcher (lib/i18n.ts
   alternateHref), the header's Latest links (lib/blog-nav.ts) and the redirects of old slugs (lib/legacy-redirects.ts)
   all read it, so a renamed slug can never leave the switcher or a redirect pointing at a 404.
   Kept free of article text on purpose: the header is a client component and the middleware runs on the edge.
   To rename a post: change its slug here and add the old one to OLD_BLOG_SLUGS. */
type Locale = 'en' | 'es';

export const BLOG_SLUGS = {
  hybrid: { en: 'memory-foam-vs-hybrid-mattress-mcallen', es: 'colchon-memory-foam-vs-hibrido-mcallen' },
  sizes: { en: 'mattress-size-guide-mcallen', es: 'guia-tamanos-de-colchon-mcallen' },
  dreamMapping: { en: 'pressure-mapping-for-sleep', es: 'dream-mapping-mapeo-de-presion' },
  wakingUpSore: { en: 'waking-up-sore-mattress-signs', es: 'despierta-adolorido-senales-colchon' },
  customFit: { en: 'custom-fit-mattress-mcallen', es: 'colchones-a-la-medida-mcallen' },
  hotSleep: { en: 'why-do-you-get-hot-while-sleeping', es: 'por-que-te-da-calor-al-dormir' },
} as const satisfies Record<string, Record<Locale, string>>;
export type BlogKey = keyof typeof BLOG_SLUGS;

/** slugs a post used to have, per language: each one is a single permanent redirect to the post's current URL */
export const OLD_BLOG_SLUGS: Record<Locale, Record<string, BlogKey>> = {
  en: { 'pressure-map-for-sleep': 'dreamMapping', 'mattresses-that-relieve-aches': 'wakingUpSore', 'custom-mattresses-improving-health': 'customFit' },
  es: { 'pressure-map-for-sleep': 'dreamMapping', 'pressure-mapping-for-sleep': 'dreamMapping', 'mattresses-that-relieve-aches': 'wakingUpSore', 'custom-mattresses-improving-health': 'customFit' },
};

/** the two slug fields of a post's data */
export const slugPair = (key: BlogKey, locale: Locale): { slug: string; altSlug: string } =>
  ({ slug: BLOG_SLUGS[key][locale], altSlug: BLOG_SLUGS[key][locale === 'en' ? 'es' : 'en'] });

/** a post's path: /blog/… or, for Spanish, /es/blog/… */
export const blogPath = (key: BlogKey, locale: Locale): string => `${locale === 'es' ? '/es' : ''}/blog/${BLOG_SLUGS[key][locale]}`;

/** the slug of a post in `target`, whichever language's slug is given (unknown slugs are returned as they are) */
export function blogSlugFor(slug: string, target: Locale): string {
  const pair = Object.values(BLOG_SLUGS).find((p) => p.en === slug || p.es === slug);
  return pair ? pair[target] : slug;
}
