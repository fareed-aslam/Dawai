import { NextResponse } from 'next/server';
import { getCrowdPrices, getSessionStore, saveCrowdPrices, SEED_BRAND_MAP } from '@/lib/crowdStore';
import { detectPriceOutlier } from '@/lib/madOutliers';
import { dkey, todayDate, uid } from '@/lib/utils';
import type { PriceObservation } from '@/types/dawai';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const brand = searchParams.get('brand');
  const includePending = searchParams.get('includePending') !== 'false';

  let list = getCrowdPrices();
  if (brand) list = list.filter(r => r.brand === brand);
  if (!includePending) list = list.filter(r => r.status === 'approved');

  const approvedCount = list.filter(r => r.status === 'approved').length;
  const pendingCount = list.filter(r => r.status === 'pending').length;

  return NextResponse.json({
    observations: list,
    stats: { total: list.length, approved: approvedCount, pending: pendingCount },
  });
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    const session = token ? getSessionStore().get(token) : undefined;

    const body = await req.json();
    const brand = String(body?.brand || '').trim();
    const price = Number(body?.price);
    const pharmacy = String(body?.pharmacy || '—').trim().slice(0, 80);
    const city = String(body?.city || '—').trim().slice(0, 50);

    if (!brand || !(price > 0) || !Number.isFinite(price)) {
      return NextResponse.json({ error: 'Valid brand and positive price are required.' }, { status: 400 });
    }

    const list = getCrowdPrices();
    const brandInfo = SEED_BRAND_MAP[brand];
    const existingApproved = list
      .filter(r => r.brand === brand && r.status !== 'rejected' && r.status !== 'pending')
      .map(r => r.price);

    const mad = detectPriceOutlier(price, existingApproved, brandInfo?.mrp);

    const entry: PriceObservation = {
      id: `c-${uid()}`,
      brand,
      price: Math.round(price),
      pharmacy: pharmacy || '—',
      city: city || '—',
      date: dkey(todayDate()),
      source: 'community',
      status: mad.isOutlier ? 'pending' : 'approved',
      isOutlier: mad.isOutlier,
      madZ: mad.modifiedZ,
      submittedBy: session?.identifier || 'anonymous-device',
    };

    const updated = [entry, ...list];
    saveCrowdPrices(updated);

    return NextResponse.json({
      ok: true,
      entry,
      mad,
      authenticated: !!session,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to save price observation.' }, { status: 400 });
  }
}
