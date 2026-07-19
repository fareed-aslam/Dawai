import type { Brand, PriceObservation } from '@/types/dawai';

export interface MadCheckResult {
  isOutlier: boolean;
  median: number;
