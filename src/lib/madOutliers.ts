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
}

/**
 * Modified Z-score using Median Absolute Deviation (MAD) for crowd-sourced price moderation.
 * Reference: Iglewicz & Hoaglin (1993): |M_i| = |0.6745 * (x_i - median) / MAD| > 3.5.
 * When fewer than 3 observations exist or MAD == 0, falls back to MRP bounds check (0.35x to 2.2x MRP).
 */
export function detectPriceOutlier(
  candidatePrice: number,
  existingPrices: number[],
  brandMrp?: number
): MadCheckResult {
  // Always guard against absurdly extreme ratios vs printed MRP
  if (brandMrp && brandMrp > 0) {
    if (candidatePrice < brandMrp * 0.35) {
      return {
        isOutlier: true,
        median: brandMrp,
        mad: 0,
        modifiedZ: -5,
        reason: `Price is >65% below printed MRP (Rs ${brandMrp}) — possible counterfeit or pack-size mismatch.`,
      };
    }
    if (candidatePrice > brandMrp * 2.2) {
      return {
        isOutlier: true,
        median: brandMrp,
        mad: 0,
        modifiedZ: 5,
        reason: `Price is >2.2× printed MRP (Rs ${brandMrp}) — flagged for moderation review.`,
      };
    }
  }

  const refPrices = existingPrices.length >= 2 ? existingPrices : brandMrp ? [...existingPrices, brandMrp] : existingPrices;
  if (refPrices.length < 2) {
    return { isOutlier: false, median: candidatePrice, mad: 0, modifiedZ: 0 };
  }

  const med = median(refPrices);
  const absDevs = refPrices.map(v => Math.abs(v - med));
  const mad = median(absDevs);

  if (mad === 0) {
    const relDiff = Math.abs(candidatePrice - med) / Math.max(1, med);
    const isOutlier = relDiff > 0.45;
    return {
      isOutlier,
      median: med,
      mad: 0,
      modifiedZ: +(relDiff * 10).toFixed(2),
      reason: isOutlier
        ? `Deviates ${(relDiff * 100).toFixed(0)}% from community median (Rs ${Math.round(med)}).`
        : undefined,
    };
  }

  const modifiedZ = (0.6745 * (candidatePrice - med)) / mad;
  const isOutlier = Math.abs(modifiedZ) > 3.5;
  return {
    isOutlier,
    median: med,
    mad,
    modifiedZ: +modifiedZ.toFixed(2),
    reason: isOutlier
      ? `MAD modified Z-score ${modifiedZ.toFixed(2)} exceeds ±3.5 threshold (median Rs ${Math.round(med)}).`
      : undefined,
  };
}

export interface SeenStats {
  avg: number;
  median: number;
  n: number;
  delta: number;
  rejectedOutliers: number;
}

/** Compute robust street-price statistics for a brand using approved, non-outlier observations. */
export function computeSeenStats(
  brand: Brand,
  observations: PriceObservation[]
): SeenStats | null {
  const forBrand = observations.filter(r => r.brand === brand.id);
  if (!forBrand.length) return null;

  const active = forBrand.filter(r => r.status !== 'rejected' && r.status !== 'pending');
  if (!active.length) return null;

  // Apply MAD filter to exclude statistical outliers even if unmoderated
  const prices = active.map(r => r.price);
  const med = median(prices);
  const mad = median(prices.map(p => Math.abs(p - med)));

  let clean = active;
  let rejectedOutliers = 0;
  if (active.length >= 4 && mad > 0) {
    clean = active.filter(r => {
      const z = Math.abs((0.6745 * (r.price - med)) / mad);
      if (z > 3.5) {
        rejectedOutliers++;
        return false;
      }
      return true;
    });
    if (!clean.length) clean = active;
  }

  const avg = clean.reduce((s, r) => s + r.price, 0) / clean.length;
  return {
    avg,
    median: median(clean.map(r => r.price)),
    n: clean.length,
    delta: ((avg - brand.mrp) / brand.mrp) * 100,
    rejectedOutliers,
  };
}
