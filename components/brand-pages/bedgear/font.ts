/* Bedgear's font, Barlow (brand.json font_url: 400/500/600/700/800), self-hosted from files in the repo with
   next/font/local: no request to fonts.googleapis.com or fonts.gstatic.com, at build time or in the browser (Google
   Fonts fetches at build time have failed Vercel builds). The files are the latin subset of @fontsource/barlow 5.3.1
   (Google Fonts' Barlow, SIL Open Font License 1.1: fonts/OFL.txt). font-display swap with a size-matched local
   fallback, so the swap does not move the text. Not preloaded: a font preload in <head> holds rendering on this site
   (the Lighthouse slow-mode stall). The local sections keep the site's Poppins. */
import localFont from 'next/font/local';

/** --bg-font in bedgear.css */
export const barlow = localFont({
  src: [
    { path: './fonts/barlow-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/barlow-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/barlow-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/barlow-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/barlow-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
  variable: '--font-bedgear',
});
