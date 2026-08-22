import { NextResponse } from 'next/server';
import { getCrowdPrices, saveCrowdPrices } from '@/lib/crowdStore';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
