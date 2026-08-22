import { NextResponse } from 'next/server';
import { getCrowdPrices, saveCrowdPrices } from '@/lib/crowdStore';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body?.status;
    if (status !== 'approved' && status !== 'rejected') {
      return NextResponse.json({ error: 'Status must be approved or rejected.' }, { status: 400 });
    }

    const list = getCrowdPrices();
    const idx = list.findIndex(r => r.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Observation not found.' }, { status: 404 });
    }

    list[idx] = {
      ...list[idx],
      status,
      isOutlier: status === 'rejected' ? true : false,
    };
    saveCrowdPrices(list);

    return NextResponse.json({ ok: true, entry: list[idx] });
  } catch {
    return NextResponse.json({ error: 'Failed to update observation.' }, { status: 400 });
  }
}
