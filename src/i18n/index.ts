import baseI18n from '@/data/seed/i18n-base.json';
import type { BilingualText, Lang } from '@/types/dawai';

export interface LangMeta {
  code: Lang;
  label: string;
  native: string;
  rtl: boolean;
  short: string;
}

export const LANGS: LangMeta[] = [
  { code: 'en', label: 'English', native: 'English', rtl: false, short: 'EN' },
  { code: 'ur', label: 'Urdu', native: 'اردو', rtl: true, short: 'اردو' },
  { code: 'sd', label: 'Sindhi', native: 'سنڌي', rtl: true, short: 'سنڌي' },
  { code: 'ps', label: 'Pashto', native: 'پښتو', rtl: true, short: 'پښتو' },
];

export const isRtl = (lang: Lang) => lang !== 'en';

// Extra keys for the 8 implemented student extensions
const EXTRA_EN: Record<string, string> = {
  m_quality: 'Bioequivalence & quality',
  m_quality_col: 'Quality / BE',
  m_be_only: 'BE / WHO-PQ only',
  map_title: 'Nearby pharmacies & observed prices',
