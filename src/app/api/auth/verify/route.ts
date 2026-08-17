import { NextResponse } from 'next/server';
import { getOtpStore, getSessionStore } from '@/lib/crowdStore';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const identifier = String(body?.identifier || '').trim();
    const otp = String(body?.otp || '').trim();

    const store = getOtpStore();
    const key = identifier.toLowerCase();
    const challenge = store.get(key);

    if (!challenge || challenge.expiresAt < Date.now()) {
      return NextResponse.json({ error: 'OTP expired or not requested.' }, { status: 400 });
    }
    if (challenge.otp !== otp) {
      return NextResponse.json({ error: 'Incorrect OTP code.' }, { status: 401 });
    }

