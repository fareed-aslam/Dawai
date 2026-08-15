import { NextResponse } from 'next/server';
import { getOtpStore } from '@/lib/crowdStore';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const identifier = String(body?.identifier || '').trim();
    if (identifier.length < 5) {
      return NextResponse.json(
        { error: 'Enter a valid Pakistani phone number or email address.' },
        { status: 400 }
      );
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    getOtpStore().set(identifier.toLowerCase(), {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    return NextResponse.json({
      ok: true,
      identifier,
      // Returned for local FYP demonstration (in production, dispatch via SMS/Email gateway)
      demoOtp: otp,
      expiresInSeconds: 300,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
