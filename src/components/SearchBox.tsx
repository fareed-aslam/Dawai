'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ScanLine, Search } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { suggestItems } from '@/lib/domain';
import type { SearchSuggestion } from '@/types/dawai';

export function SearchBox({
  variant = 'hero',
  inputRef,
}: {
  variant?: 'hero' | 'mini';
  inputRef?: React.RefObject<HTMLInputElement | null>;
