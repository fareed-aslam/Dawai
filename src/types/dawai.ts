export type Lang = 'en' | 'ur' | 'sd' | 'ps';

export type TherapeuticClass =
  | 'pain'
  | 'abx'
  | 'diabetes'
  | 'heart'
  | 'gut'
  | 'allergy'
  | 'supp'
  | 'neuro'
  | 'other';

export type DosageForm =
  | 'tablet'
  | 'capsule'
  | 'syrup'
  | 'suspension'
  | 'sachet'
  | 'inhaler'
  | 'drops';

export type AwareCategory = 'access' | 'watch' | 'reserve';

export type BilingualText = {
  en: string;
  ur: string;
  sd?: string;
  ps?: string;
};

export interface Molecule {
  id: string;
  en: string;
  ur: string;
  sd?: string;
  ps?: string;
  tc: TherapeuticClass;
  ik: string;
  cls: string;
  uses: BilingualText;
  counsel: BilingualText;
  tags: string[];
  groups?: string[];
  abx?: boolean;
  aware?: AwareCategory;
  nti?: boolean;
  maxDaily?: number;
  imported?: boolean;
}

export type BrandRow = [
  string, // mol
  string, // name
  string, // mfr
  string, // strength
  DosageForm, // form
  number, // units
  string, // packLabel
  number, // mrp
  number? // orig (0|1)
];

export interface Brand {
  id: string;
  mol: string;
  name: string;
  mfr: string;
  strength: string;
  form: DosageForm;
  units: number;
  packLabel: string;
  mrp: number;
  orig: boolean;
  unit: number;
  imported?: boolean;
}

export type QualityTier = 'who_pq' | 'originator' | 'drap_be' | 'cgmp' | 'drap_reg';

export interface QualityInfo {
  tier: QualityTier;
  score: number; // 1-100
  stars: number; // 1-5
  label: string;
  badge: string;
  beProven: boolean;
  whoPq: boolean;
  drapGmp: boolean;
  note: string;
}

export interface DrugInfoSheet {
  key: string;
  se: BilingualText;
  ci: BilingualText;
  preg: BilingualText;
  lact: BilingualText;
  store: BilingualText;
  missed: BilingualText;
}

export interface PriceObservation {
  id: string;
  brand: string;
  price: number;
  pharmacy: string;
  city: string;
  date: string;
  seed?: boolean;
  source?: 'seed' | 'local' | 'community';
  status?: 'approved' | 'pending' | 'rejected';
  isOutlier?: boolean;
  madZ?: number;
  submittedBy?: string;
  lat?: number;
  lng?: number;
}

export interface PharmacyLocation {
  id: string;
  name: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  hours: string;
  phone: string;
  verified24h?: boolean;
}

export type WhoKey = 'me' | 'ammi' | 'abbu' | 'child' | 'other';

export interface CabinetItem {
  id: string;
  brand: string;
  dose: number;
  who: WhoKey;
  name: string;
  times: string[];
  added: string;
  expiry?: string; // YYYY-MM
  qty?: number | null;
  opened?: string; // YYYY-MM-DD
  until?: string; // YYYY-MM-DD
  rxId?: string;
}

export type AgeBand = 'infant' | 'child' | 'teen' | 'adult' | 'senior';

export interface FamilyProfile {
  id: string;
  who: WhoKey;
  name: string;
  age: AgeBand;
  sex: 'f' | 'm';
  pregnant: boolean;
  lactating: boolean;
  allergies: string[];
  conditions: string[];
  notes: string;
}

export interface RxItem {
  brand: string;
  dose: number; // units per dose
  freq: number; // doses per day (1-4)
  days: number;
  start: string; // YYYY-MM-DD
  color?: string;
}

export interface Prescription {
  id: string;
  who: WhoKey;
  name: string;
  doctor: string;
  date: string;
  dx: string;
  items: RxItem[];
  sent?: boolean;
}

export interface AbxCourse {
  id: string;
  brand: string;
  who: WhoKey;
  name: string;
  start: string;
  days: number;
  perDay: number;
  itemId: string;
  stopped?: string;
}

export interface InteractionRule {
  a?: string[];
  b?: string[];
  dup?: string;
  sev: 'high' | 'moderate' | 'low';
  t: string;
  en: string;
  ur: string;
}

export interface InteractionWarning {
  sev: 'high' | 'moderate' | 'low';
  t: string;
  parties: string[];
  en: string;
  ur: string;
}

export interface ProfileAlert {
  sev: 'high' | 'moderate';
  mol: string;
  brandName?: string;
  kind: string;
  msg: string;
}

export interface InboxMessage {
  id: string;
  key?: string;
  type: 'info' | 'warn' | 'alert';
  title: string;
  body: string;
  href: string;
  when: string;
  read: boolean;
}

export interface AppSettings {
  text: 'normal' | 'large';
  motion: 'auto' | 'reduce';
}

export interface DrapImportStore {
  asOf: string;
  rows: BrandRow[];
  molecules?: Molecule[];
}

export interface RecentSearch {
  label: string;
  mol: string;
  brand?: string;
}

export interface SearchSuggestion {
  type: 'brand' | 'molecule' | 'condition' | 'class';
  label: string;
  sub: string;
  mol?: string;
  brand?: string;
  tc?: TherapeuticClass;
  keys: string[];
}

export interface CrowdUser {
  identifier: string;
  token: string;
  role: 'contributor' | 'moderator';
  verifiedAt: string;
}
