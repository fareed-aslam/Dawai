import type { Brand, BrandRow, DosageForm, Lang, Molecule, TherapeuticClass } from '@/types/dawai';
import { translate } from '@/i18n';
import { FORMS, slug, TC_LIST } from './utils';

const CSV_ALIASES: Record<string, string[]> = {
