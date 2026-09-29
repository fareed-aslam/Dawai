'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { localizedName } from '@/i18n';
import { rs2, TC_LIST, unitLabel } from '@/lib/utils';
import { TcIcon } from '@/components/TcIcon';
import type { TherapeuticClass } from '@/types/dawai';
