import type { Brand, BrandRow, DosageForm, Lang, Molecule, TherapeuticClass } from '@/types/dawai';
import { translate } from '@/i18n';
import { FORMS, slug, TC_LIST } from './utils';

const CSV_ALIASES: Record<string, string[]> = {
  molecule: ['molecule', 'generic', 'generic name', 'salt', 'inn', 'active ingredient', 'molecule_en'],
  molecule_ur: ['molecule_ur', 'urdu', 'generic_ur', 'name_ur'],
  tc: ['tc', 'therapeutic class', 'category', 'group'],
  cls: ['class', 'drug class', 'pharmacology'],
  uses: ['uses', 'used for', 'indication', 'indications'],
