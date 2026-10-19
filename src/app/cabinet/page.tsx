'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Baby,
  Box,
  Camera,
  Check,
  CheckCircle2,
  Edit3,
  Heart,
  Pill,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import {
  AGE_OPTS,
  ALLERGY_OPTS,
  cheapestEq,
  checkInteractions,
  COND_OPTS,
  courseActive,
  daysOfStock,
  expiryStatus,
  EXTRAS,
  INTERACTIONS,
  isLiquidOld,
  itemMonthly,
  personAlerts,
  personKey,
  profileAlerts,
