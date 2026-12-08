/* Bedgear's client-side pieces for components/brand-pages/BrandPage.tsx: the font only. brand.json lists one browser
   script, the shared snooze-promo.js; the offers are rendered on the server, so it is not loaded (the package has no
   js/ folder for this brand). */
import type { BrandParts } from '../types';
import { barlow } from './font';
import styles from './fonts.module.css';

export const BEDGEAR_PARTS: BrandParts = {
  fontClass: `${barlow.variable} ${styles.fonts}`,
};
