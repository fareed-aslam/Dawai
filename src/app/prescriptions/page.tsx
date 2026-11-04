'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Award,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Flame,
  Plus,
  Printer,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import stewardshipSeed from '@/data/seed/stewardshipSafety.json';
import { useDawai } from '@/context/DawaiContext';
import {
  completionStreak,
  courseStats,
  RX_COLORS,
  rxCalc,
  rxTotals,
  whoLabel,
} from '@/lib/domain';
import { addDays, dkey, rs, todayDate, WHO_LIST } from '@/lib/utils';
