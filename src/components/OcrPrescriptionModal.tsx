'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, CheckCircle2, FileText, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import {
  parseOcrPrescriptionText,
  SAMPLE_OCR_PRESCRIPTIONS,
  type OcrParseResult,
