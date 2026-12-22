/** Content packs. A pack is one plain data object (type Pack); add a new one to PACKS and it appears everywhere. */
import { DE } from './de';
import { TH } from './thermo';
import { VIB } from './vib';
import type { Pack } from './types';

export { DE, TH, VIB };
export const PACKS: Pack[] = [VIB, DE, TH];
