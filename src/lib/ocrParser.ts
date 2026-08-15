import type { Brand, Molecule, RxItem } from '@/types/dawai';
import { dkey, todayDate } from './utils';

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[n];
}

export interface OcrMatchedItem extends RxItem {
  matchedText: string;
  confidence: number; // 0..100
  brandName: string;
  strength: string;
}

export interface OcrParseResult {
  doctor: string;
  dx: string;
  items: OcrMatchedItem[];
}

function detectFreq(line: string): number {
  const l = line.toLowerCase();
  if (/\b(qid|4x|four times|1\+1\+1\+1|q6h)\b/.test(l)) return 4;
  if (/\b(tds|tid|3x|three times|1\+1\+1|q8h|صبح دوپہر شام)\b/.test(l)) return 3;
  if (/\b(bd|bid|2x|twice|1\+0\+1|q12h|صبح شام)\b/.test(l)) return 2;
  if (/\b(od|hs|once|1\+0\+0|0\+0\+1|q24h|روزانہ)\b/.test(l)) return 1;
  return 2;
}

function detectDays(line: string): number {
  const mWeek = line.match(/(\d+)\s*(week|weeks|wk|wks|ہفتہ|ہفتے)/i);
  if (mWeek) return Math.min(90, Math.max(1, parseInt(mWeek[1], 10) * 7));
  const mDay = line.match(/(?:x|for|×)?\s*(\d+)\s*(day|days|d\b|دن)/i);
  if (mDay) return Math.min(90, Math.max(1, parseInt(mDay[1], 10)));
  return 5;
}

function detectDose(line: string): number {
  const m = line.match(/\b(\d+)\s*(tab|tabs|cap|caps|tsp|spoon|sachet|puff)/i);
  if (m) return Math.min(6, Math.max(1, parseInt(m[1], 10)));
  return 1;
}

function detectStrengthNum(line: string): string | null {
  const m = line.match(/(\d+(?:\.\d+)?)\s*(mg|mcg|g|iu)/i);
  return m ? `${m[1]} ${m[2].toLowerCase()}` : null;
}

/**
 * Fuzzy-matches OCR-recognised prescription lines against BRANDS and MOLECULES using Levenshtein distance
 * and extracts dosage, frequency (OD/BD/TDS/QID/1+0+1), and duration (days/weeks).
 */
export function parseOcrPrescriptionText(
  rawText: string,
  brands: Brand[],
  molecules: Molecule[]
): OcrParseResult {
  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  let doctor = '';
  let dx = '';
  const items: OcrMatchedItem[] = [];
  const usedBrands = new Set<string>();
  const today = dkey(todayDate());

  for (const line of lines) {
    if (!doctor && /^(dr\.?|doctor|ڈاکٹر)/i.test(line)) {
      doctor = line.slice(0, 60);
      continue;
    }
    if (!dx && /^(dx|diagnosis|c\/o|complaint|تشخیص)/i.test(line)) {
      dx = line.replace(/^(dx|diagnosis|c\/o|complaint|تشخیص)\s*[:\-]?\s*/i, '').slice(0, 80);
      continue;
    }

    // Tokenize words of length >= 4 for fuzzy matching
    const tokens = line
      .replace(/[^a-zA-Z0-9\u0600-\u06FF\s]/g, ' ')
      .split(/\s+/)
      .filter(tok => tok.length >= 4);

    if (!tokens.length) continue;

    let bestBrand: Brand | null = null;
    let bestScore = 0;
    let matchedTok = '';
    const lineStrength = detectStrengthNum(line);

    for (const tok of tokens) {
      const tLow = tok.toLowerCase();
      // Skip common non-medicine keywords
      if (['tab', 'tabs', 'tablet', 'cap', 'capsule', 'syrup', 'days', 'week', 'daily', 'twice', 'after', 'meal', 'before', 'food', 'patient', 'date'].includes(tLow)) {
        continue;
      }

      // 1. Check brands
      for (const b of brands) {
        const bName = b.name.toLowerCase().split(/\s+/)[0];
        if (bName.length < 4) continue;
        const dist = levenshtein(tLow, bName);
        const maxLen = Math.max(tLow.length, bName.length);
        let sim = (1 - dist / maxLen) * 100;
        if (lineStrength && b.strength.toLowerCase().includes(lineStrength)) {
          sim += 10;
        }
        if (sim >= 74 && sim > bestScore) {
          bestScore = Math.min(100, Math.round(sim));
          bestBrand = b;
          matchedTok = tok;
        }
      }

      // 2. Check molecules if no strong brand hit
      if (bestScore < 85) {
        for (const m of molecules) {
          const mName = m.en.toLowerCase();
          const dist = levenshtein(tLow, mName);
          const maxLen = Math.max(tLow.length, mName.length);
          const sim = (1 - dist / maxLen) * 100;
          if (sim >= 76 && sim > bestScore) {
            const candidateBrands = brands.filter(b => b.mol === m.id);
            const preferred =
              (lineStrength && candidateBrands.find(b => b.strength.toLowerCase().includes(lineStrength))) ||
              candidateBrands.sort((a, b) => a.unit - b.unit)[0];
            if (preferred) {
              bestScore = Math.min(98, Math.round(sim));
              bestBrand = preferred;
              matchedTok = tok;
            }
          }
        }
      }
    }

    if (bestBrand && !usedBrands.has(bestBrand.id)) {
      usedBrands.add(bestBrand.id);
      items.push({
        brand: bestBrand.id,
        brandName: bestBrand.name,
        strength: bestBrand.strength,
        dose: detectDose(line),
        freq: detectFreq(line),
        days: detectDays(line),
        start: today,
        matchedText: matchedTok,
        confidence: bestScore,
      });
    }
  }

  return { doctor, dx, items };
}

export const SAMPLE_OCR_PRESCRIPTIONS = [
  {
    label: 'Respiratory Infection (Augmentin + Panadol + Rigix)',
    text: `Dr. Kamran Siddiqui — Shifa Clinic Lahore
Dx: Acute Bacterial Sinusitis / Throat Infection
1. Tab Augmentin 625mg — 1 tab BD (1+0+1) x 7 days
2. Tab Panadol 500mg — 1 tab TDS x 5 days
3. Tab Rigix 10mg — 1 tab OD (0+0+1) x 7 days`,
  },
  {
    label: 'Diabetes & Lipids Follow-up (Glucophage + Lipitor + Risek)',
    text: `Dr. Saima Tariq — Aga Khan Medical Centre Karachi
Dx: Type 2 Diabetes & Dyslipidaemia
1. Tab Glucophage 500mg — 1 tab BD x 30 days
2. Tab Lipitor 20mg — 1 tab OD x 30 days
3. Cap Risek 20mg — 1 cap OD before breakfast x 14 days`,
  },
];
