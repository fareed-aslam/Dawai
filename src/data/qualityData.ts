import type { Brand, Molecule, QualityInfo, QualityTier } from '@/types/dawai';

/**
 * Illustrative bioequivalence & quality rating profiles by manufacturer & brand status.
 * Grounded in WHO Prequalification (WHO-PQ), PIC/S / cGMP certification, and DRAP bioequivalence standards.
 */
const WHO_PQ_MFRS = new Set([
  'Getz Pharma', 'Getz', 'GSK', 'GSK (Aspen)', 'Sanofi', 'Pfizer', 'Abbott',
  'Novartis', 'AstraZeneca', 'Boehringer', 'Bayer', 'Merck', 'MSD', 'Roche',
  'Astellas', 'Servier', 'Sandoz', 'Martin Dow', 'Martin Dow (Merck)',
]);

const DRAP_BE_MFRS = new Set([
  'Sami', 'Sami Pharma', 'Hilton', 'Hilton Pharma', 'Searle', 'The Searle Co.',
  'Ferozsons', 'Highnoon', 'High-Q', 'CCL', 'Pharmevo', 'PharmEvo', 'ATCO',
  'Barrett Hodgson', 'Bosch', 'Macter', 'OBS', 'AGP', 'Nabiqasim', 'Tabros',
  'Scotmann', 'Zafa', 'Efroze', 'Reckitt', 'Sante', 'Mediceena', 'Brookes',
]);

// Brand-level WHO-PQ / BE overrides (illustrative)
const BRAND_OVERRIDES: Record<string, Partial<QualityInfo>> = {
  'glucophage-500-mg-tablet': {
    tier: 'originator',
    score: 98,
    stars: 5,
    beProven: true,
    whoPq: true,
    note: 'Reference originator formulation; benchmark for metformin bioequivalence studies.',
  },
  'getformin-500-mg-tablet': {
    tier: 'who_pq',
    score: 94,
    stars: 5,
    beProven: true,
    whoPq: true,
    note: 'WHO-prequalified / PIC/S cGMP facility with documented in-vivo bioequivalence vs reference.',
  },
  'lipiget-20-mg-tablet': {
    tier: 'who_pq',
    score: 95,
    stars: 5,
    beProven: true,
    whoPq: true,
    note: 'WHO-PQ & PIC/S GMP inspected manufacturing site; comparative dissolution & BE profile verified.',
  },
  'risek-20-mg-capsule': {
    tier: 'who_pq',
    score: 95,
    stars: 5,
    beProven: true,
    whoPq: true,
    note: 'Enteric-coated pellets with documented bioequivalence from PIC/S-aligned manufacturer.',
  },
  'augmentin-625-mg-tablet': {
    tier: 'originator',
    score: 98,
    stars: 5,
    beProven: true,
    whoPq: true,
    note: 'Originator co-amoxiclav reference product with global stability & dissolution standards.',
  },
  'calamox-625-mg-tablet': {
    tier: 'drap_be',
    score: 91,
    stars: 4,
    beProven: true,
    whoPq: false,
    note: 'DRAP bioequivalence-tested generic manufactured in cGMP-certified penicillin block.',
  },
  'eltroxin-50-mcg-tablet': {
    tier: 'originator',
    score: 97,
    stars: 5,
    beProven: true,
    whoPq: true,
    note: 'Originator NTI formulation. Keep brand consistent once TSH is stabilised.',
  },
};

export function getBrandQuality(b: Brand): QualityInfo {
  const ov = BRAND_OVERRIDES[b.id];
  if (ov && ov.tier) {
    return buildQualityInfo(ov.tier, ov.score ?? 92, ov.beProven ?? true, ov.whoPq ?? false, ov.note);
  }

  if (b.orig) {
    return buildQualityInfo(
      'originator',
      97,
      true,
      true,
      `Originator / innovator brand (${b.mfr}). Reference benchmark for therapeutic equivalence.`
    );
  }

  const mfrNorm = b.mfr.trim();
  if (WHO_PQ_MFRS.has(mfrNorm) || [...WHO_PQ_MFRS].some(m => mfrNorm.toLowerCase().includes(m.toLowerCase()))) {
    return buildQualityInfo(
      'who_pq',
      93,
      true,
      true,
      `${b.mfr}: PIC/S / WHO-aligned cGMP facility with bioequivalence documentation (illustrative).`
    );
  }

  if (DRAP_BE_MFRS.has(mfrNorm) || [...DRAP_BE_MFRS].some(m => mfrNorm.toLowerCase().includes(m.toLowerCase()))) {
    return buildQualityInfo(
      'drap_be',
      87,
      true,
      false,
      `${b.mfr}: DRAP cGMP-compliant local manufacturer with comparative dissolution / BE testing (illustrative).`
    );
  }

  if (b.imported) {
    return buildQualityInfo(
      'drap_reg',
      78,
      false,
      false,
      `Imported via CSV (${b.mfr}). Verify DRAP registration number & batch quality on the physical carton.`
    );
  }

  return buildQualityInfo(
    'cgmp',
    82,
    false,
    false,
    `${b.mfr}: DRAP-registered cGMP brand. Ask pharmacist for batch registration & pack verification.`
  );
}

function buildQualityInfo(
  tier: QualityTier,
  score: number,
  beProven: boolean,
  whoPq: boolean,
  note?: string
): QualityInfo {
  const meta: Record<QualityTier, { label: string; badge: string; stars: number }> = {
    originator: { label: 'Originator Ref', badge: 'Originator', stars: 5 },
    who_pq: { label: 'WHO-PQ / PIC/S', badge: 'WHO-PQ', stars: 5 },
    drap_be: { label: 'DRAP BE Verified', badge: 'BE Verified', stars: 4 },
    cgmp: { label: 'cGMP Certified', badge: 'cGMP', stars: 4 },
    drap_reg: { label: 'DRAP Registered', badge: 'DRAP Reg', stars: 3 },
  };
  const m = meta[tier];
  return {
    tier,
    score,
    stars: m.stars,
    label: m.label,
    badge: m.badge,
    beProven,
    whoPq,
    drapGmp: true,
    note: note || `${m.label} (illustrative seed status — verify on DRAP portal).`,
  };
}

/** Molecule-level summary for the Quick facts card (implements qualityRating(molecule)). */
export function qualityRating(molecule: Molecule, brands: Brand[]): {
  summary: string;
  beCount: number;
  whoCount: number;
  total: number;
  bestValueBe?: Brand;
} {
  if (!brands.length) {
    return { summary: 'No brands rated', beCount: 0, whoCount: 0, total: 0 };
  }
  const scored = brands.map(b => ({ b, q: getBrandQuality(b) }));
  const beList = scored.filter(x => x.q.beProven);
  const whoCount = scored.filter(x => x.q.whoPq).length;
  const bestValueBe = [...beList].sort((a, b) => a.b.unit - b.b.unit)[0]?.b;
  return {
    summary: `${beList.length}/${brands.length} BE/WHO-PQ verified${whoCount ? ` (${whoCount} WHO-PQ/Orig)` : ''}`,
    beCount: beList.length,
    whoCount,
    total: brands.length,
    bestValueBe,
  };
}
