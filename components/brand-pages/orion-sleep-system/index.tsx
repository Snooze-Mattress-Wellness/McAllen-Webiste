/* The Orion Sleep System page's client-side pieces for components/brand-pages/BrandPage.tsx: the two fonts and the
   brand's own script as delivered (js/orion.js: the temperature picker and the click-to-play video; it attaches one
   click listener to the document and guards against a second run, so it is loaded once per document and keeps working
   after client-side navigation; registry scripts_once). brand.json also lists the shared snooze-promo.js, which this
   site never loads: the offers are rendered on the server. */
import type { BrandParts } from '../types';
import BrandScripts from '../BrandScripts';
import { brandScripts } from '@/lib/brand-pages/page';
import { orionMontserrat, orionPoppins } from './font';
import styles from './fonts.module.css';

export const ORION_PARTS: BrandParts = {
  fontClass: `${orionPoppins.variable} ${orionMontserrat.variable} ${styles.fonts}`,
  Scripts: ({ brand }) => <BrandScripts scripts={brandScripts(brand)} />,
};
