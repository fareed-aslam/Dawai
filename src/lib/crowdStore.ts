import fs from 'fs';
import path from 'path';
import seedLogRows from '@/data/seed/seedLogRows.json';
import brandRows from '@/data/seed/brandRows.json';
import type { BrandRow, PriceObservation } from '@/types/dawai';
import { brandFromRow, daysAgo, dkey } from './utils';

const DATA_DIR = path.join(process.cwd(), '.dawai-data');
const PRICES_FILE = path.join(DATA_DIR, 'crowd-prices.json');

interface OtpChallenge {
  otp: string;
  expiresAt: number;
}

interface Session {
  identifier: string;
  role: 'contributor' | 'moderator';
  verifiedAt: string;
}

// Module-level globals survive across HMR in Next.js dev server
const g = globalThis as unknown as {
  __dawaiPrices?: PriceObservation[];
  __dawaiOtps?: Map<string, OtpChallenge>;
  __dawaiSessions?: Map<string, Session>;
};

export const SEED_BRANDS = (brandRows as BrandRow[]).map(r => brandFromRow(r));
export const SEED_BRAND_MAP = Object.fromEntries(SEED_BRANDS.map(b => [b.id, b]));

function buildSeedObservations(): PriceObservation[] {
  return (seedLogRows as [string, number, string, string, number][]).map(
    ([brand, price, pharmacy, city, ago]) => ({
      id: `seed-${brand}-${ago}`,
      brand,
      price,
      pharmacy,
      city,
      date: dkey(daysAgo(ago)),
      seed: true,
      source: 'seed',
      status: 'approved',
      isOutlier: false,
    })
  );
}

export function getCrowdPrices(): PriceObservation[] {
  if (g.__dawaiPrices) return g.__dawaiPrices;
  try {
    if (fs.existsSync(PRICES_FILE)) {
      const raw = fs.readFileSync(PRICES_FILE, 'utf8');
      const parsed = JSON.parse(raw) as PriceObservation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        g.__dawaiPrices = parsed;
        return g.__dawaiPrices;
      }
    }
  } catch {}
  g.__dawaiPrices = buildSeedObservations();
  return g.__dawaiPrices;
}

export function saveCrowdPrices(list: PriceObservation[]): void {
  g.__dawaiPrices = list;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(PRICES_FILE, JSON.stringify(list, null, 2));
  } catch {
    // Graceful fallback to in-memory if filesystem is read-only
  }
}

export function getOtpStore(): Map<string, OtpChallenge> {
  if (!g.__dawaiOtps) g.__dawaiOtps = new Map();
  return g.__dawaiOtps;
}

export function getSessionStore(): Map<string, Session> {
  if (!g.__dawaiSessions) g.__dawaiSessions = new Map();
  return g.__dawaiSessions;
}
