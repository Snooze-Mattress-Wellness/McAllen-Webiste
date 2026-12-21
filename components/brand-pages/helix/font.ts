/* Helix's fonts (brand.json font_url: Nunito Sans 400/600/700/800 and Libre Baskerville italic 400, the accent word in
   each heading), self-hosted from files in the repo with next/font/local like Bedgear's Barlow: no request to
   fonts.googleapis.com or fonts.gstatic.com, at build time or in the browser (Google Fonts fetches at build time have
   failed Vercel builds). The files are the latin subset of @fontsource/nunito-sans 5.3.1 and
   @fontsource/libre-baskerville 5.3.1 (Google Fonts' files, SIL Open Font License 1.1: fonts/OFL-*.txt). font-display
   swap with a size-matched local fallback, so the swap does not move the text. Not preloaded: a font preload in <head>
   holds rendering on this site (the Lighthouse slow-mode stall). The local sections keep the site's Poppins. */
import localFont from 'next/font/local';

/** --hx-sans in helix.css */
export const nunitoSans = localFont({
  src: [
    { path: './fonts/nunito-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/nunito-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/nunito-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/nunito-sans-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
  variable: '--font-helix-sans',
});

/** --hx-serif in helix.css (italic only: the vendor CSS uses it for <em> at weight 400) */
export const libreBaskerville = localFont({
  src: [{ path: './fonts/libre-baskerville-latin-400-italic.woff2', weight: '400', style: 'italic' }],
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
  variable: '--font-helix-serif',
});
