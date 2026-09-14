'use client';

import React from 'react';
import {
  Activity,
  Brain,
  Droplet,
  Heart,
  Leaf,
  Pill,
  Shield,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { TherapeuticClass } from '@/types/dawai';

export function TcIcon({ tc, size = 20, className = '' }: { tc: TherapeuticClass; size?: number; className?: string }) {
  const props = { size, className, style: { flexShrink: 0 } };
  switch (tc) {
    case 'pain':
      return <Thermometer {...props} />;
    case 'abx':
      return <Shield {...props} />;
    case 'diabetes':
      return <Droplet {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'gut':
      return <Activity {...props} />;
    case 'allergy':
      return <Wind {...props} />;
    case 'supp':
      return <Leaf {...props} />;
    case 'neuro':
      return <Brain {...props} />;
    default:
      return <Pill {...props} />;
  }
}
