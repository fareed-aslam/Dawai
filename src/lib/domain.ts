import interactionsSeed from '@/data/seed/interactions.json';
import profileRulesSeed from '@/data/seed/profileRules.json';
import infoSeed from '@/data/seed/infoList.json';
import type {
  AbxCourse,
  Brand,
  CabinetItem,
  DrugInfoSheet,
  FamilyProfile,
  InteractionRule,
  InteractionWarning,
  Lang,
  Molecule,
  Prescription,
  ProfileAlert,
  RxItem,
  SearchSuggestion,
  TherapeuticClass,
} from '@/types/dawai';
import { localizedName, translate } from '@/i18n';
import { addDays, diffDays, dkey, fill, mgPerUnit, nf, parseDay, sameSF, TC_LIST, todayDate } from './utils';

const SEV_RANK: Record<string, number> = { high: 0, moderate: 1, low: 2 };

export const EXTRAS = interactionsSeed.EXTRAS as { id: string; en: string; ur: string }[];
export const INTERACTIONS = interactionsSeed.INTERACTIONS as InteractionRule[];
export const EXTRA_MAP = Object.fromEntries(EXTRAS.map(e => [e.id, e]));

export const ALLERGY_OPTS = profileRulesSeed.ALLERGY_OPTS as string[];
export const COND_OPTS = profileRulesSeed.COND_OPTS as string[];
export const AGE_OPTS = profileRulesSeed.AGE_OPTS as string[];
