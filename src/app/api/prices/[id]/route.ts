import { NextResponse } from 'next/server';
import { getCrowdPrices, saveCrowdPrices } from '@/lib/crowdStore';

export async function PATCH(
