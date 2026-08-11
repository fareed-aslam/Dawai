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
