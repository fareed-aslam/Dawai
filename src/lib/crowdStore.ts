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

