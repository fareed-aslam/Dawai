import { NextResponse } from 'next/server';
import { PHARMACIES } from '@/data/pharmacies';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get('city')?.trim().toLowerCase();
  const list = city ? PHARMACIES.filter(p => p.city.toLowerCase() === city) : PHARMACIES;
  return NextResponse.json({ pharmacies: list });
}
