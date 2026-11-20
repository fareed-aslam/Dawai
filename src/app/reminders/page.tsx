'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Download,
  Flame,
  Pill,
  Plus,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import {
  adherenceOn,
  adherenceStreak,
  courseActive,
