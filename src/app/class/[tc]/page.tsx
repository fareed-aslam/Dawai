'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { localizedName } from '@/i18n';
import { rs2, TC_LIST, unitLabel } from '@/lib/utils';
import { TcIcon } from '@/components/TcIcon';
import type { TherapeuticClass } from '@/types/dawai';

export default function ClassPage({ params }: { params: Promise<{ tc: string }> }) {
  const { tc } = use(params);
  const { molecules, brands, lang, t } = useDawai();

