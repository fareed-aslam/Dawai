import { NextResponse } from 'next/server';
import { getCrowdPrices, getSessionStore, saveCrowdPrices, SEED_BRAND_MAP } from '@/lib/crowdStore';
import { detectPriceOutlier } from '@/lib/madOutliers';
import { dkey, todayDate, uid } from '@/lib/utils';
import type { PriceObservation } from '@/types/dawai';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const brand = searchParams.get('brand');
  const includePending = searchParams.get('includePending') !== 'false';
