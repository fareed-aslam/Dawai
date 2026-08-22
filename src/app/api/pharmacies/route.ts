import { NextResponse } from 'next/server';
import { PHARMACIES } from '@/data/pharmacies';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
