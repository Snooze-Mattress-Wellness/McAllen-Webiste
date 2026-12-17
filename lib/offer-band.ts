/* The crossing-ribbons band of the home page (two diagonal marquee ribbons under the hero, styles in
   overrides/global.css .snz-cross), written on the server for the offer in lib/offer.ts.
   The home pages are converted builder documents whose runtime (Vue) hydrates from a payload inside the page, so the
   band has to be the same in the markup and in that payload. Both carry the placeholder OFFER_BAND_SLOT as the content
   of one custom-code element (scripts/ribbon-band.mjs puts it there); components/GhlPage.tsx fills it on each render
   through a page slot (lib/home-shop.ts). Without an active offer the placeholder, an HTML comment, stays: no band, no
   space taken. */
import { isOfferActive, type OfferConfig } from './offer.ts';

export const OFFER_BAND_SLOT = '<!--snz-offer-band-->';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CHEV = '<svg class="snz-cross__sep" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
/* a small tag icon anchors every repeat of the headline, the first item */
const TAG = '<svg class="snz-cross__tag" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2.5 12.5V2.5h10l8.1 8.1a2 2 0 0 1 0 2.8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"></path><circle cx="7.5" cy="7.5" r="1.6" fill="currentColor"></circle></svg>';

/** The band's HTML, or '' when there is no offer or it isn't running now (store time). Ribbon A (orange, in front)
    scrolls left, ribbon B right; each track holds two identical copies, so the 50% loop is seamless. Only ribbon A's
    first item set is readable text: every repeat is aria-hidden, so it is read once. */
export function offerBandHtml(offer: OfferConfig | null, locale: 'en' | 'es', now: Date = new Date()): string {
  if (!offer || !isOfferActive(offer, now)) return '';
  const items = [offer.headline[locale], ...offer.details[locale].split(/\s*·\s*/)].map((t) => t.trim()).filter(Boolean);
  if (!items.length) return '';
  const set = items.map((t, i) => `<span class="snz-cross__item${i === 0 ? ' snz-cross__item--lead' : ''}">${i === 0 ? TAG : ''}${esc(t)}</span>${CHEV}`).join('');
  const hidden = `<span class="snz-cross__copy" aria-hidden="true">${set.repeat(3)}</span>`;
  const first = `<span class="snz-cross__copy">${set}<span class="snz-cross__rep" aria-hidden="true">${set.repeat(2)}</span></span>`;
  const href = `${locale === 'es' ? '/es' : ''}${offer.cta.href}`;
  return `<a class="snz-cross" href="${esc(href)}" aria-label="${esc(`${offer.cta.label[locale]}: ${offer.headline[locale]}`)}" data-snz-cross="${locale}"${offer.endDate ? ` data-snz-offer-end="${esc(offer.endDate)}"` : ''}>`
    + `<div class="snz-cross__rb snz-cross__rb--a"><div class="snz-cross__track">${first}${hidden}</div></div>`
    + `<div class="snz-cross__rb snz-cross__rb--b" aria-hidden="true"><div class="snz-cross__track">${hidden}${hidden}</div></div></a>`;
}

/** Puts `html` where `placeholder` stands in a converted page's body: in the markup, and in the builder payload (JSON
    inside a script, where "<" is written \u003C). */
export function fillPlaceholder(body: string, placeholder: string, html: string): string {
  const inScript = (s: string) => JSON.stringify(s).slice(1, -1).split('<').join('\\u003C');
  return body.split(placeholder).join(html).split(inScript(placeholder)).join(inScript(html));
}
