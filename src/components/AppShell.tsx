'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  ClipboardList,
  Info,
  Pill,
  Search,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
