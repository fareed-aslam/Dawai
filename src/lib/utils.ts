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
];

export const WHO_LIST: WhoKey[] = ['me', 'ammi', 'abbu', 'child', 'other'];

export const store = {
  get<T>(k: string, d: T): T {
    if (typeof window === 'undefined') return d;
    try {
      const v = window.localStorage.getItem(NS + k);
      return v == null ? d : (JSON.parse(v) as T);
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown): boolean {
    if (typeof window === 'undefined') return false;
    try {
      window.localStorage.setItem(NS + k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
  del(k: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(NS + k);
    } catch {}
  },
  keys(): string[] {
    if (typeof window === 'undefined') return [];
    const out: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(NS)) out.push(k.slice(NS.length));
    }
    return out;
  },
  bytes(): number {
    if (typeof window === 'undefined') return 0;
    return this.keys().reduce(
      (n, k) => n + (window.localStorage.getItem(NS + k) || '').length * 2,
      0
    );
  },
};

export const uid = () => Math.random().toString(36).slice(2, 9);
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const nf = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 });
export const nf2 = new Intl.NumberFormat('en-PK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const rs = (n: number) => 'Rs ' + nf.format(Math.round(n));
export const rs2 = (n: number) => 'Rs ' + (n >= 100 ? nf.format(Math.round(n)) : nf2.format(n));

export function todayDate(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function dkey(d: Date | string | number): string {
  const x = new Date(d);
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return `${x.getFullYear()}-${m}-${day}`;
}

export function parseDay(s: string | undefined | null): Date | null {
  const [y, m, d] = String(s || '')
    .split('-')
    .map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function addDays(d: Date | string, n: number): Date {
  const x = typeof d === 'string' ? parseDay(d) || new Date(d) : new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function daysAgo(n: number): Date {
  return addDays(todayDate(), -n);
}

export function diffDays(a: Date | string, b: Date | string): number {
  const da = parseDay(typeof a === 'string' ? a : dkey(a));
  const db = parseDay(typeof b === 'string' ? b : dkey(b));
  if (!da || !db) return 0;
  return Math.round((da.getTime() - db.getTime()) / 864e5);
}

export function fmtDate(
  d: Date | string,
  opt: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
): string {
  const dateObj = typeof d === 'string' ? parseDay(d) || new Date(d) : d;
  return dateObj.toLocaleDateString('en-PK', opt);
}

export function monthKey(d: Date | string): string {
  return (typeof d === 'string' ? d : dkey(d)).slice(0, 7);
}

export function fill(s: string, vars: Record<string, string | number>): string {
  return String(s).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

export function brandFromRow(row: BrandRow, imported = false): Brand {
  const [mol, name, mfr, strength, form, units, packLabel, mrp, orig] = row;
  return {
    id: slug(`${name}-${strength}-${form}`),
    mol,
    name,
    mfr,
    strength,
    form,
    units: +units,
    packLabel,
    mrp: +mrp,
    orig: !!orig,
    unit: +mrp / +units,
    imported,
  };
}

export const sameSF = (a: Brand, b: Brand) =>
  a.mol === b.mol && a.strength === b.strength && a.form === b.form;

export const mgPerUnit = (b: Brand) => parseFloat(b.strength) || 0;

export const savePct = (ref: Brand, b: Brand) => ((ref.unit - b.unit) / ref.unit) * 100;

export const unitLabel = (b: Brand, lang: Lang) => translate(lang, 'u_' + b.form);

export const doseText = (n: number, b: Brand, lang: Lang) => {
  const ul = unitLabel(b, lang);
  return /^\d/.test(ul) ? `${n} × ${ul}` : `${n} ${ul}`;
};

export function downloadFile(name: string, text: string, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    ta.remove();
    return ok;
  }
}
