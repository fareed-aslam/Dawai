import { NextResponse } from 'next/server';
import { getOtpStore } from '@/lib/crowdStore';

export async function POST(req: Request) {
  try {
