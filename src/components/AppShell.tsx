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
import { LANGS } from '@/i18n';
import type { Lang } from '@/types/dawai';
import { SearchBox } from './SearchBox';
import {
  AddCabinetModal,
  InboxModal,
  ShortcutsModal,
  ToastStack,
  TourModal,
} from './GlobalOverlays';
