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
