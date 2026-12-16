/* Blog entries shown in the site navigation (header dropdown + mobile drawer). Kept tiny on purpose:
   the header is a client component and must not pull the full article content into every page.
   Hrefs are English paths; the header localizes them (/es/...) for the Spanish site. */
import type { Locale } from './i18n';
import { BLOG_SLUGS } from './blog-slugs.ts';

export const BLOG_INDEX = { label: 'All articles', href: '/blog' };

export const BLOG_NAV = [
  { label: 'Why Do You Get Hot While Sleeping?', href: `/blog/${BLOG_SLUGS.hotSleep.en}`, blurb: 'Body heat, bedding, the room and the mattress' },
  { label: 'Memory Foam or Hybrid? A Guide for Hot McAllen Nights', href: `/blog/${BLOG_SLUGS.hybrid.en}`, blurb: 'Which sleeps cooler, which suits couples, how long each lasts' },
  { label: 'Full vs. Queen vs. King: Mattress Size Chart', href: `/blog/${BLOG_SLUGS.sizes.en}`, blurb: 'Inches and cm, room sizes and who each size suits' },
  { label: 'Custom-Fit Mattresses: Why the Right Fit Matters', href: `/blog/${BLOG_SLUGS.customFit.en}`, blurb: 'What goes into your fit, couples and budget' },
  { label: 'Dream Mapping: How It Finds Your Fit', href: `/blog/${BLOG_SLUGS.dreamMapping.en}`, blurb: 'What the colors mean and what happens at a visit' },
  { label: 'Waking Up Sore? 7 Signs to Check', href: `/blog/${BLOG_SLUGS.wakingUpSore.en}`, blurb: 'How to tell if your mattress has lost support' },
];

export const BLOG_NAV_ES = [
  { label: '¿Por Qué Te Da Calor al Dormir?', href: `/blog/${BLOG_SLUGS.hotSleep.es}`, blurb: 'Calor corporal, ropa de cama, la recámara y el colchón' },
  { label: '¿Memory Foam o Híbrido? Guía para las Noches Calurosas de McAllen', href: `/blog/${BLOG_SLUGS.hybrid.es}`, blurb: 'Cuál duerme más fresco, cuál conviene a las parejas, cuánto dura cada uno' },
  { label: 'Medidas de colchón: twin, full, queen y king', href: `/blog/${BLOG_SLUGS.sizes.es}`, blurb: 'En pulgadas y cm, tamaños de recámara y para quién es cada uno' },
  { label: 'Colchones a la medida: cómo encontrar su ajuste', href: `/blog/${BLOG_SLUGS.customFit.es}`, blurb: 'Qué cuenta en su ajuste, parejas y presupuesto' },
  { label: 'Dream Mapping: cómo encuentra su ajuste', href: `/blog/${BLOG_SLUGS.dreamMapping.es}`, blurb: 'Qué significan los colores y cómo es una visita' },
  { label: '¿Despierta adolorido? 7 señales para revisar', href: `/blog/${BLOG_SLUGS.wakingUpSore.es}`, blurb: 'Cómo saber si su colchón perdió soporte' },
];

export const blogNav = (locale: Locale) => (locale === 'es' ? BLOG_NAV_ES : BLOG_NAV);
