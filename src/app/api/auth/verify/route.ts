import { NextResponse } from 'next/server';
import { getOtpStore, getSessionStore } from '@/lib/crowdStore';
import crypto from 'crypto';

export async function POST(req: Request) {
