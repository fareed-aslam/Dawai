import gtinSeed from './seed/gtinSeed.json';

/**
 * Extended illustrative Pakistan GS1 (896) GTIN-13 barcode map.
 * Combines the original 14 GTIN_SEED entries with additional commonly surveyed cartons.
 */
export const GTIN_EXTENDED: Record<string, string> = {
  ...gtinSeed,
  '8964000110039': 'febrol-500-mg-tablet',
  '8964000110046': 'calpol-120-mg-5-ml-syrup',
  '8964000210026': 'disprin-300-mg-tablet',
  '8964000210033': 'loprin-75-mg-tablet',
  '8964000210040': 'ponstan-250-mg-tablet',
  '8964000310037': 'calamox-625-mg-tablet',
  '8964000310044': 'ciproxin-500-mg-tablet',
