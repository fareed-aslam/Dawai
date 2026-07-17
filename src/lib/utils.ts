import type { Brand, BrandRow, DosageForm, Lang, TherapeuticClass, WhoKey } from '@/types/dawai';
import { translate } from '@/i18n';

export const NS = 'dawai:';

export const FORMS: DosageForm[] = [
  'tablet',
  'capsule',
  'syrup',
  'suspension',
  'sachet',
  'inhaler',
  'drops',
];

export const TC_LIST: TherapeuticClass[] = [
  'pain',
  'abx',
  'diabetes',
  'heart',
  'gut',
  'allergy',
  'supp',
  'neuro',
  'other',
];

export const POPULAR = [
  'paracetamol',
  'amoxicillin',
  'metformin',
  'atorvastatin',
  'omeprazole',
  'amlodipine',
  'azithromycin',
  'cetirizine',
