'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Award,
  Bell,
  Box,
  Camera,
  CheckCircle2,
  ClipboardList,
  Database,
  Globe,
  Info,
  Layers,
  MapPin,
  Pill,
  ScanLine,
  Shield,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { INFO_LIST, INTERACTIONS } from '@/lib/domain';

const COMPLETED_EXTENSIONS = [
  {
    title: 'Full DRAP MRP CSV Import with New Molecules',
    fn: 'importDrapMrp(csvText)',
    tag: 'data',
    desc: 'Supports creating brand-new molecules dynamically via molecule_ur, tc, class, uses, uses_ur, counsel & gtin columns with automatic INFO defaults.',
    href: '/settings',
    icon: Database,
  },
