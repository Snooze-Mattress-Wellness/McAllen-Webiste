/* Each brand's client-side pieces (font, ported browser scripts). A new brand adds its folder here. */
import type { BrandKey } from '@/lib/brand-pages/types';
import type { BrandParts } from './types';
import { TEMPUR_PEDIC_PARTS } from './tempur-pedic';
import { BEAUTYREST_PARTS } from './beautyrest';
import { SERTA_PARTS } from './serta';
import { SEALY_PARTS } from './sealy';
import { STEARNS_FOSTER_PARTS } from './stearns-foster';
import { COPPER_PARTS } from './copper-by-spring-air';
import { KING_KOIL_PARTS } from './king-koil';
import { SNOOZE_O_PEDIC_PARTS } from './snooze-o-pedic';
import { BEDGEAR_PARTS } from './bedgear';
import { HELIX_PARTS } from './helix';
import { ORION_PARTS } from './orion-sleep-system';

export const BRAND_PARTS: Readonly<Record<BrandKey, BrandParts>> = {
  'tempur-pedic': TEMPUR_PEDIC_PARTS,
  beautyrest: BEAUTYREST_PARTS,
  serta: SERTA_PARTS,
  sealy: SEALY_PARTS,
  'stearns-foster': STEARNS_FOSTER_PARTS,
  'copper-by-spring-air': COPPER_PARTS,
  'king-koil': KING_KOIL_PARTS,
  'snooze-o-pedic': SNOOZE_O_PEDIC_PARTS,
  bedgear: BEDGEAR_PARTS,
  helix: HELIX_PARTS,
  'orion-sleep-system': ORION_PARTS,
};
