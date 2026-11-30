'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import stewardshipSeed from '@/data/seed/stewardshipSafety.json';
import { useDawai } from '@/context/DawaiContext';
import { copyText, dkey, todayDate } from '@/lib/utils';
import { BilingualBlock } from '@/components/BilingualBlock';

const CHECKS = stewardshipSeed.CHECKS as { en: string; ur: string }[];
const TIPS = stewardshipSeed.TIPS as { en: string; ur: string }[];
const ABX_MSG = stewardshipSeed.ABX_MSG as { en: string; ur: string };

export default function SafetyPage() {
  const { safetyChecks, setSafetyChecks, t, toast } = useDawai();

  const [med, setMed] = useState('');
  const [batch, setBatch] = useState('');
  const [pharm, setPharm] = useState('');
  const [city, setCity] = useState('');
  const [concern, setConcern] = useState('');
