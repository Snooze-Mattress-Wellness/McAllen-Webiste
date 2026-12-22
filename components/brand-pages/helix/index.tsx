/* Helix's client-side pieces for components/brand-pages/BrandPage.tsx: the two fonts and the "Proven Better Sleep"
   arrival motion (Motion.tsx). brand.json lists one browser script, the shared snooze-promo.js; the offers are rendered
   on the server, so it is not loaded (the package has no js/ folder for this brand). */
import type { BrandParts } from '../types';
import { libreBaskerville, nunitoSans } from './font';
import HelixMotion from './Motion';
import styles from './fonts.module.css';

export const HELIX_PARTS: BrandParts = {
  fontClass: `${nunitoSans.variable} ${libreBaskerville.variable} ${styles.fonts}`,
  Scripts: ({ brand }) => <HelixMotion wrapperClass={brand.site.wrapper_class} />,
};
