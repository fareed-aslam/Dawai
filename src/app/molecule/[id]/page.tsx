'use client';

import React, { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  Baby,
  BarChart3,
  BookOpen,
  Box,
  ChevronDown,
  Clock,
  Coins,
  Columns2,
  FileText,
  Flag,
  Heart,
  MapPin,
  Plus,
  Printer,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { getBrandQuality, qualityRating } from '@/data/qualityData';
import { infoOf } from '@/lib/domain';
import { computeSeenStats } from '@/lib/madOutliers';
import { localizedName } from '@/i18n';
import { rs, rs2, sameSF, savePct, unitLabel } from '@/lib/utils';
import { BilingualBlock } from '@/components/BilingualBlock';
import { TcIcon } from '@/components/TcIcon';
