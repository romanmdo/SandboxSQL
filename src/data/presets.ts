import type { DatabasePreset } from '../types/database.ts';
import { PRACTICO2_PRESETS } from './presets/practico2.ts';
import { PRACTICO2_COMPL_PRESETS } from './presets/practico2Compl.ts';
import { PRACTICO3_PRESETS } from './presets/practico3.ts';

export { PRACTICO2_PRESETS } from './presets/practico2.ts';
export { PRACTICO2_COMPL_PRESETS } from './presets/practico2Compl.ts';
export { PRACTICO3_PRESETS } from './presets/practico3.ts';

export const DATABASE_PRESETS: DatabasePreset[] = [
  ...PRACTICO2_PRESETS,
  ...PRACTICO2_COMPL_PRESETS,
  ...PRACTICO3_PRESETS,
];
