/* The Orion Sleep System page's fonts (brand.json font_url: Poppins 300/600/700 for display, Montserrat 400/500/600 for
   body), self-hosted from files in the repo with next/font/local like Bedgear's Barlow and Helix's pair: no request to
   fonts.googleapis.com or fonts.gstatic.com, at build time or in the browser. The site's own Poppins (the root layouts,
   400–800) has no 300 weight, which the page's headings use, so the page carries its own three Poppins files. The files
   are the latin subset of @fontsource/poppins 5.3.1 and @fontsource/montserrat 5.3.1 (Google Fonts' files, SIL Open Font
   License 1.1: fonts/OFL-*.txt). font-display swap with a size-matched local fallback. Not preloaded: a font preload in
   <head> holds rendering on this site (the Lighthouse slow-mode stall). The shared promo slot and FAQ take these fonts
   too (orion.css restyles them in Orion's colours). */
import localFont from 'next/font/local';

/** --or-display in orion.css */
export const orionPoppins = localFont({
  src: [
    { path: './fonts/poppins-latin-300-normal.woff2', weight: '300', style: 'normal' },
    { path: './fonts/poppins-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/poppins-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
  variable: '--font-orion-display',
});

/** --or-body in orion.css */
export const orionMontserrat = localFont({
  src: [
    { path: './fonts/montserrat-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/montserrat-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/montserrat-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
  variable: '--font-orion-body',
});
