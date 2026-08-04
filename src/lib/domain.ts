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
export const ALLERGY_MAP = profileRulesSeed.ALLERGY_MAP as Record<string, { high: string[]; moderate: string[] }>;
export const COND_MAP = profileRulesSeed.COND_MAP as Record<string, { high: string[]; moderate: string[] }>;
export const PREG_HIGH = profileRulesSeed.PREG_HIGH as string[];
export const PREG_MOD = profileRulesSeed.PREG_MOD as string[];
export const LACT_LIST = profileRulesSeed.LACT_LIST as string[];
export const CHILD_AVOID = profileRulesSeed.CHILD_AVOID as string[];
export const SENIOR_CAUTION = profileRulesSeed.SENIOR_CAUTION as string[];

export const INFO_LIST = infoSeed.INFO_LIST as DrugInfoSheet[];
export const INFO_MAP: Record<string, DrugInfoSheet> = Object.fromEntries(INFO_LIST.map(i => [i.key, i]));

export function infoOf(m: Molecule): DrugInfoSheet {
  if (INFO_MAP[m.ik]) return INFO_MAP[m.ik];
  // Dynamic sensible default INFO sheet for imported new molecules
  const d = infoSeed.defaults;
  return {
    key: m.ik || m.id,
    se: {
      en: 'Check the pack leaflet for side effects specific to this imported medicine; stop and seek help if rash, swelling or breathing trouble occurs.',
      ur: 'اس درآمد شدہ دوا کے ضمنی اثرات کے لیے پیک کا پرچہ دیکھیں؛ خارش، سوجن یا سانس کی تکلیف ہو تو فوراً روکیں۔',
    },
    ci: {
      en: 'Tell your doctor or pharmacist about allergies, liver or kidney disease and all other medicines you take before starting.',
      ur: 'شروع کرنے سے پہلے ڈاکٹر یا فارماسسٹ کو الرجی، جگر یا گردے کی بیماری اور باقی دواؤں کے بارے میں بتائیں۔',
    },
    preg: { en: d.PREG_ASK[0], ur: d.PREG_ASK[1] },
    lact: { en: d.LACT_CAUTION[0], ur: d.LACT_CAUTION[1] },
    store: { en: d.STORE_DEFAULT[0], ur: d.STORE_DEFAULT[1] },
    missed: m.abx
      ? { en: d.MISSED_ABX[0], ur: d.MISSED_ABX[1] }
      : { en: d.MISSED_DEFAULT[0], ur: d.MISSED_DEFAULT[1] },
  };
}

// ---------- Cabinet helpers ----------
export const personKey = (it: { who: string; name?: string }) =>
  it.who === 'other' ? 'other:' + (it.name || 'Other') : it.who;

export function whoLabel(it: { who: string; name?: string }, lang: Lang): string {
  return it.who === 'other' ? it.name || translate(lang, 'who_other') : translate(lang, 'who_' + it.who);
}

export const courseActive = (it: CabinetItem, onDay = todayDate()): boolean =>
  !it.until || diffDays(it.until, onDay) >= 0;

export const cheapestEq = (b: Brand, brands: Brand[]): Brand => {
  const eq = brands.filter(x => sameSF(x, b)).sort((x, y) => x.unit - y.unit);
  return eq[0] || b;
};

export const itemMonthly = (it: CabinetItem, brMap: Record<string, Brand>): number => {
  const b = brMap[it.brand];
  if (!b || !courseActive(it)) return 0;
  return b.unit * it.dose * 30;
};

// ---------- Interaction engine (37 rules + 4g paracetamol limit) ----------
export function checkInteractions(
  items: CabinetItem[],
  extras: string[],
  molMap: Record<string, Molecule>,
  brMap: Record<string, Brand>
): InteractionWarning[] {
  const entities: { id: string; mol?: string; name: string; tokens: Set<string> }[] = [];

  items.forEach(it => {
    const b = brMap[it.brand];
    if (!b) return;
    const m = molMap[b.mol];
    if (!m) return;
    entities.push({
      id: it.id,
      mol: m.id,
      name: b.name,
      tokens: new Set([m.id, ...(m.groups || [])]),
    });
  });

  extras.forEach(eid => {
    const e = EXTRA_MAP[eid];
    if (!e) return;
    entities.push({
      id: 'ex:' + eid,
      name: e.en,
      tokens: new Set([eid]),
    });
  });

  const out: InteractionWarning[] = [];

  for (const r of INTERACTIONS) {
    if (r.dup) {
      const hits = entities.filter(e => e.mol && e.tokens.has(r.dup!));
      const distinctMols = new Set(hits.map(h => h.mol));
      if (distinctMols.size >= 2) {
        out.push({
          sev: r.sev,
          t: r.t,
          parties: [...new Set(hits.map(h => h.name))],
          en: r.en,
          ur: r.ur,
        });
      }
    } else if (r.a && r.b) {
      const aHits = entities.filter(e => r.a!.some(tok => e.tokens.has(tok)));
      const bHits = entities.filter(e => r.b!.some(tok => e.tokens.has(tok)));
      let matched = false;
      const partyNames = new Set<string>();
      for (const ah of aHits) {
        for (const bh of bHits) {
          if (ah.id !== bh.id) {
            matched = true;
            partyNames.add(ah.name);
            partyNames.add(bh.name);
          }
        }
      }
      if (matched) {
        out.push({
          sev: r.sev,
          t: r.t,
          parties: [...partyNames],
          en: r.en,
          ur: r.ur,
        });
      }
    }
  }

  // Paracetamol 4g / day limit
  const paraMol = molMap.paracetamol;
  const mg = items
    .filter(it => brMap[it.brand]?.mol === 'paracetamol')
    .reduce((s, it) => s + mgPerUnit(brMap[it.brand]) * it.dose, 0);
  if (paraMol?.maxDaily && mg > paraMol.maxDaily) {
    out.push({
      sev: 'high',
      t: 'Paracetamol over 4 g / day',
      parties: ['Paracetamol'],
      en: `Total paracetamol across this person's items is ${nf.format(mg)} mg/day — above the 4,000 mg adult limit. Risk of liver damage: remove duplicates or lower the dose.`,
      ur: `اس فرد کی دواؤں میں پیراسیٹامول کی کل مقدار ${nf.format(mg)} ملی گرام روزانہ ہے — بالغوں کی حد 4000 ملی گرام سے زیادہ۔ جگر کو نقصان کا خطرہ: دوہری دوا ہٹائیں یا خوراک کم کریں۔`,
    });
  }

  return out.sort((x, y) => SEV_RANK[x.sev] - SEV_RANK[y.sev]);
}

// ---------- Family profile alerts ----------
export function profileAlerts(
  profile: FamilyProfile | undefined,
  molId: string,
  molMap: Record<string, Molecule>,
  lang: Lang
): ProfileAlert[] {
  if (!profile) return [];
  const m = molMap[molId];
  if (!m) return [];
  const molName = localizedName(lang, m);
  const alerts: ProfileAlert[] = [];

  (profile.allergies || []).forEach(al => {
    const rule = ALLERGY_MAP[al];
    if (!rule) return;
    if (rule.high.includes(molId)) {
      alerts.push({
        sev: 'high',
        mol: molId,
        kind: 'allergy',
        msg: fill(translate(lang, 'pa_allergy_high'), { mol: molName, allergy: translate(lang, 'al_' + al) }),
      });
    } else if (rule.moderate.includes(molId)) {
      alerts.push({
        sev: 'moderate',
        mol: molId,
        kind: 'allergy',
        msg: fill(translate(lang, 'pa_allergy_mod'), { mol: molName, allergy: translate(lang, 'al_' + al) }),
      });
    }
  });

  (profile.conditions || []).forEach(cd => {
    const rule = COND_MAP[cd];
    if (!rule) return;
    if (rule.high.includes(molId)) {
      alerts.push({
        sev: 'high',
        mol: molId,
        kind: 'condition',
        msg: fill(translate(lang, 'pa_cond_high'), { mol: molName, cond: translate(lang, 'cd_' + cd) }),
      });
    } else if (rule.moderate.includes(molId)) {
      alerts.push({
        sev: 'moderate',
        mol: molId,
        kind: 'condition',
        msg: fill(translate(lang, 'pa_cond_mod'), { mol: molName, cond: translate(lang, 'cd_' + cd) }),
      });
    }
  });

  if (profile.pregnant) {
    if (PREG_HIGH.includes(molId)) {
      alerts.push({
        sev: 'high',
        mol: molId,
        kind: 'pregnancy',
        msg: fill(translate(lang, 'pa_preg_high'), { mol: molName }),
      });
    } else if (PREG_MOD.includes(molId)) {
      alerts.push({
        sev: 'moderate',
        mol: molId,
        kind: 'pregnancy',
        msg: fill(translate(lang, 'pa_preg_mod'), { mol: molName }),
      });
    }
  }

  if (profile.lactating && LACT_LIST.includes(molId)) {
    alerts.push({
      sev: 'moderate',
      mol: molId,
      kind: 'lactation',
      msg: fill(translate(lang, 'pa_lact'), { mol: molName }),
    });
  }

  if ((profile.age === 'infant' || profile.age === 'child') && CHILD_AVOID.includes(molId)) {
    alerts.push({
      sev: 'high',
      mol: molId,
      kind: 'age',
      msg: fill(translate(lang, 'pa_child'), { mol: molName }),
    });
  }

  if (profile.age === 'senior' && SENIOR_CAUTION.includes(molId)) {
    alerts.push({
      sev: 'moderate',
      mol: molId,
      kind: 'age',
      msg: fill(translate(lang, 'pa_senior'), { mol: molName }),
    });
  }

  return alerts.sort((a, b) => SEV_RANK[a.sev] - SEV_RANK[b.sev]);
}

export function personAlerts(
  who: string,
  items: CabinetItem[],
  profiles: FamilyProfile[],
  molMap: Record<string, Molecule>,
  brMap: Record<string, Brand>,
  lang: Lang
): ProfileAlert[] {
  const prof = profiles.find(p => p.who === who);
  if (!prof) return [];
  const out: ProfileAlert[] = [];
  const seen = new Set<string>();
  items.forEach(it => {
    const b = brMap[it.brand];
    if (!b) return;
    profileAlerts(prof, b.mol, molMap, lang).forEach(a => {
      const k = `${a.mol}|${a.kind}|${a.msg}`;
      if (!seen.has(k)) {
        seen.add(k);
        out.push({ ...a, brandName: b.name });
      }
    });
  });
  return out.sort((a, b) => SEV_RANK[a.sev] - SEV_RANK[b.sev]);
}

// ---------- Stock & expiry ----------
export function expiryStatus(ym?: string): { status: 'unknown' | 'expired' | 'soon' | 'ok'; daysLeft: number | null } {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return { status: 'unknown', daysLeft: null };
  const [y, m] = ym.split('-').map(Number);
  const lastDay = new Date(y, m, 0); // last day of month
  const daysLeft = diffDays(lastDay, todayDate());
  if (daysLeft < 0) return { status: 'expired', daysLeft };
  if (daysLeft <= 90) return { status: 'soon', daysLeft };
  return { status: 'ok', daysLeft };
}

export function daysOfStock(it: CabinetItem): number | null {
  if (it.qty == null || it.qty < 0 || !it.dose) return null;
  return Math.floor(it.qty / it.dose);
}

export function isLiquidOld(it: CabinetItem, brMap: Record<string, Brand>): boolean {
  const b = brMap[it.brand];
  if (!b || !it.opened) return false;
  if (!['syrup', 'suspension', 'drops'].includes(b.form)) return false;
  return diffDays(todayDate(), it.opened) > 28;
}

export function stockIssues(items: CabinetItem[], brMap: Record<string, Brand>) {
  return items.filter(it => {
    const ex = expiryStatus(it.expiry);
    const dos = daysOfStock(it);
    return ex.status === 'expired' || ex.status === 'soon' || (dos != null && dos <= 7) || isLiquidOld(it, brMap);
  });
}

// ---------- Prescriptions ----------
export const STD_TIMES: Record<number, string[]> = {
  1: ['08:00'],
  2: ['08:00', '20:00'],
  3: ['08:00', '14:00', '20:00'],
  4: ['06:00', '12:00', '18:00', '22:00'],
};

export const RX_COLORS = ['#0f9d8a', '#e4603d', '#6b4fc8', '#2c6fcf', '#b87a00', '#c53d3d'];

export function rxCalc(item: RxItem, brMap: Record<string, Brand>, allBrands: Brand[]) {
  const b = brMap[item.brand];
  if (!b) return null;
  const totalUnits = item.dose * item.freq * item.days;
  const packs = Math.ceil(totalUnits / b.units);
  const cost = packs * b.mrp;
  const cheap = cheapestEq(b, allBrands);
  const cheapPacks = Math.ceil(totalUnits / cheap.units);
  const cheapCost = cheapPacks * cheap.mrp;
  const end = dkey(addDays(item.start, Math.max(0, item.days - 1)));
  return { b, totalUnits, packs, cost, cheap, cheapPacks, cheapCost, saving: Math.max(0, cost - cheapCost), end };
}

export function rxTotals(rx: Prescription, brMap: Record<string, Brand>, allBrands: Brand[]) {
  let cost = 0;
  let cheapCost = 0;
  rx.items.forEach(it => {
    const c = rxCalc(it, brMap, allBrands);
    if (c) {
      cost += c.cost;
      cheapCost += c.cheapCost;
    }
  });
  return { cost, cheapCost, saving: Math.max(0, cost - cheapCost) };
}

// ---------- Reminders & Adherence ----------
export const doseKey = (it: { id: string }, tm: string) => `${it.id}@${tm}`;

export function scheduledOn(
  dayStr: string,
  items: CabinetItem[],
  brMap: Record<string, Brand>
): { it: CabinetItem; tm: string }[] {
  const day = parseDay(dayStr);
  if (!day) return [];
  const out: { it: CabinetItem; tm: string }[] = [];
  items.forEach(it => {
    if (!brMap[it.brand] || !it.times?.length) return;
    if (it.added && diffDays(dayStr, it.added) < 0) return;
    if (it.until && diffDays(it.until, dayStr) < 0) return;
    it.times.forEach(tm => out.push({ it, tm }));
  });
  return out.sort((a, b) => a.tm.localeCompare(b.tm));
}

export function adherenceOn(
  dayStr: string,
  items: CabinetItem[],
  takenMap: Record<string, string[]>,
  brMap: Record<string, Brand>
): number | null {
  const sched = scheduledOn(dayStr, items, brMap);
  if (!sched.length) return null;
  const taken = new Set(takenMap[dayStr] || []);
  const hit = sched.filter(s => taken.has(doseKey(s.it, s.tm))).length;
  return hit / sched.length;
}

export function adherenceStreak(
  items: CabinetItem[],
  takenMap: Record<string, string[]>,
  brMap: Record<string, Brand>
): number {
  let n = 0;
  const todayStr = dkey(todayDate());
  const todayFull = adherenceOn(todayStr, items, takenMap, brMap) === 1;
  for (let i = todayFull ? 0 : 1; i < 365; i++) {
    const dayStr = dkey(addDays(todayDate(), -i));
    if (adherenceOn(dayStr, items, takenMap, brMap) === 1) n++;
    else break;
  }
  return n;
}

// ---------- Antibiotic Stewardship ----------
export function courseStats(course: AbxCourse, takenMap: Record<string, string[]>) {
  const expected = course.days * course.perDay;
  const endDate = addDays(course.start, Math.max(0, course.days - 1));
  const endStr = dkey(endDate);
  const today = todayDate();

  let taken = 0;
  for (let i = 0; i < course.days; i++) {
    const k = dkey(addDays(course.start, i));
    const list = takenMap[k] || [];
    taken += list.filter(x => x.startsWith(course.itemId + '@')).length;
  }
  taken = Math.min(expected, taken);

  const daysElapsed = Math.max(0, Math.min(course.days, diffDays(today, course.start) + 1));
  const expectedSoFar = daysElapsed * course.perDay;
  const ended = diffDays(today, endDate) > 0;
  const pct = expected > 0 ? Math.round((taken / expected) * 100) : 0;

  let status: 'stopped' | 'complete' | 'incomplete' | 'late' | 'ongoing' = 'ongoing';
  if (course.stopped) {
    status = 'stopped';
  } else if (ended) {
    status = pct >= 90 ? 'complete' : 'incomplete';
  } else if (expectedSoFar - taken > course.perDay) {
    status = 'late';
  } else {
    status = 'ongoing';
  }

  const leftover = status === 'stopped' || status === 'incomplete' ? Math.max(0, expected - taken) : 0;
  return { expected, taken, pct, endStr, status, leftover, ended, expectedSoFar };
}

export function completionStreak(courses: AbxCourse[], takenMap: Record<string, string[]>): number {
  const sorted = [...courses].sort((a, b) => b.start.localeCompare(a.start));
  let s = 0;
  for (const c of sorted) {
    const st = courseStats(c, takenMap);
    if (st.status === 'ongoing' || st.status === 'late') continue;
    if (st.status === 'complete') s++;
    else break;
  }
  return s;
}

// ---------- Search Index ----------
export function buildSearchIndex(
  molecules: Molecule[],
  brands: Brand[],
  molMap: Record<string, Molecule>,
  lang: Lang
): SearchSuggestion[] {
  const ix: SearchSuggestion[] = [];
  molecules.forEach(m => {
    ix.push({
      type: 'molecule',
      label: m.en,
      sub: m.cls,
      mol: m.id,
      keys: [m.en, m.ur, m.sd || '', m.ps || '', m.id].filter(Boolean),
    });
    (m.tags || []).forEach(tag => {
      ix.push({
        type: 'condition',
        label: tag,
        sub: m.en,
        mol: m.id,
        keys: [tag],
      });
    });
  });

  const seen = new Set<string>();
  brands.forEach(b => {
    if (seen.has(b.name) || !molMap[b.mol]) return;
    seen.add(b.name);
    ix.push({
      type: 'brand',
      label: b.name,
      sub: `${b.mfr} · ${molMap[b.mol].en}`,
      mol: b.mol,
      brand: b.id,
      keys: [b.name],
    });
  });

  TC_LIST.forEach((tc: TherapeuticClass) => {
    ix.push({
      type: 'class',
      label: translate(lang, 'tc_' + tc),
      sub: translate('ur', 'tc_' + tc),
      tc,
      keys: [
        translate('en', 'tc_' + tc),
        translate('ur', 'tc_' + tc),
        translate('sd', 'tc_' + tc),
        translate('ps', 'tc_' + tc),
      ],
    });
  });

  return ix;
}

export function suggestItems(query: string, index: SearchSuggestion[]): SearchSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const pri: Record<string, number> = { brand: 0, molecule: 1, condition: 2, class: 3 };
  return index
    .map(it => {
      let s = 0;
      for (const k of it.keys) {
        const kk = k.toLowerCase();
        if (kk === q) s = Math.max(s, 3);
        else if (kk.startsWith(q)) s = Math.max(s, 2);
        else if (kk.includes(q)) s = Math.max(s, 1);
      }
      return { it, s };
    })
    .filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s || pri[a.it.type] - pri[b.it.type] || a.it.label.localeCompare(b.it.label))
    .slice(0, 8)
    .map(x => x.it);
}

export function biggestPriceGap(molecules: Molecule[], brands: Brand[]) {
  let gap = { r: 1, m: molecules[0] };
  molecules.forEach(m => {
    const groups: Record<string, number[]> = {};
    brands
      .filter(b => b.mol === m.id)
      .forEach(b => {
        (groups[b.strength + b.form] ||= []).push(b.unit);
      });
    Object.values(groups).forEach(u => {
      if (u.length < 2) return;
      const r = Math.max(...u) / Math.min(...u);
      if (r > gap.r) gap = { r, m };
    });
  });
  return gap;
}
