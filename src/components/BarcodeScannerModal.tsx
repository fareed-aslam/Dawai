'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Camera, CheckCircle2, Info, Save, ScanLine, Search, X } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';

export function BarcodeScannerModal() {
  const {
    scannerOpen,
    setScannerOpen,
    gtinMap,
    brMap,
    molMap,
    brands,
    linkGtin,
    pushRecent,
    t,
    toast,
  } = useDawai();

  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const [manual, setManual] = useState('');
