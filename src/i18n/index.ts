import baseI18n from '@/data/seed/i18n-base.json';
import type { BilingualText, Lang } from '@/types/dawai';

export interface LangMeta {
  code: Lang;
  label: string;
  native: string;
  rtl: boolean;
  short: string;
}
