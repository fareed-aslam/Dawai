import type { Brand, Molecule, RxItem } from '@/types/dawai';
import { dkey, todayDate } from './utils';

export function levenshtein(a: string, b: string): number {
  const m = a.length;
