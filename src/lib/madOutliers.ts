import type { Brand, PriceObservation } from '@/types/dawai';

export interface MadCheckResult {
  isOutlier: boolean;
  median: number;
  mad: number;
  modifiedZ: number;
  reason?: string;
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
