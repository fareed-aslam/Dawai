import type { PharmacyLocation } from '@/types/dawai';

/**
 * Illustrative Pakistani pharmacy coordinates matching SEED_LOG_ROWS and major cities.
 * Used by the Leaflet Pharmacy Locator map (findNearbyPharmacies).
 */
export const PHARMACIES: PharmacyLocation[] = [
  // Lahore
  {
    id: 'servaid-lhr-gulberg',
