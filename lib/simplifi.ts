/* Simpli.fi tags on this site (December 11, 2026, client-approved):
     site tag        b781856a-…  every page, in <head> (components/Tracking.tsx, unchanged since the first build)
     conversion A    c12e1802-…  the Dream Mapping appointment thank-you page only (/dream/map/thank/you, /es/…):
                                 the GoHighLevel calendar lrAns7Z8j3vEJW3DC0Yr redirects there after a booking
     conversion B    bbe1f4c5-…  the contact form thank-you page only (/thank/you, /es/…): the GoHighLevel form
                                 0BTnYKylVR6OcWJug3r8 (the contact page) redirects there after a submission
     click to call   3677c5a0-…  injected at click time on any tel: link (public/snz-events.js), never on page load
   A and B load through next/script (afterInteractive) from the root layouts' TrackingBody, so they never run on any
   other page and the generated thank-you pages stay untouched. Every tag is async with
   referrerpolicy="no-referrer-when-downgrade", as Simpli.fi's snippet has it. */
import { sitePath } from './google-tag.ts';

export const SIMPLIFI_TAG_ORIGIN = 'https://tag.simpli.fi';

export const SIMPLIFI_TAGS = {
  site: 'b781856a-502d-46d8-a1da-c8e46665edab',
  dreamMappingThankYou: 'c12e1802-8361-445d-8138-f64b0af0d79b',
  contactThankYou: 'bbe1f4c5-7c3a-475d-8258-5924f2739bc4',
  clickToCall: '3677c5a0-3e5c-4862-900b-ee3b4521bd99',
} as const;

export const SIMPLIFI_REFERRER_POLICY = 'no-referrer-when-downgrade' as const;

export const simplifiTagUrl = (id: string): string => `${SIMPLIFI_TAG_ORIGIN}/sifitag/${id}`;

/** The conversion tag of a page, by path (English or Spanish): A on the Dream Mapping thank-you page, B on the
    contact thank-you page, none anywhere else. */
export function simplifiConversionFor(pathname: string): { key: 'dreamMappingThankYou' | 'contactThankYou'; id: string } | null {
  const path = sitePath(pathname);
  if (path === '/dream/map/thank/you') return { key: 'dreamMappingThankYou', id: SIMPLIFI_TAGS.dreamMappingThankYou };
  if (path === '/thank/you') return { key: 'contactThankYou', id: SIMPLIFI_TAGS.contactThankYou };
  return null;
}
