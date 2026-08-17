import { NextResponse } from 'next/server';
import { getOtpStore, getSessionStore } from '@/lib/crowdStore';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const identifier = String(body?.identifier || '').trim();
    const otp = String(body?.otp || '').trim();

