'use client';

import React from 'react';
import { useDawai } from '@/context/DawaiContext';
import { bilingualPair } from '@/i18n';
import type { BilingualText } from '@/types/dawai';

export function BilingualBlock({
  text,
  className = '',
}: {
