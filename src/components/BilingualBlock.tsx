'use client';

import React from 'react';
import { useDawai } from '@/context/DawaiContext';
import { bilingualPair } from '@/i18n';
import type { BilingualText } from '@/types/dawai';

export function BilingualBlock({
  text,
  className = '',
}: {
  text: BilingualText;
  className?: string;
}) {
  const { lang } = useDawai();
  const { primary, secondary, primaryRtl, secondaryRtl } = bilingualPair(lang, text);
  return (
    <div className={className}>
      <div className={primaryRtl ? 'ur' : ''} style={primaryRtl ? { textAlign: 'inherit' } : undefined}>
        {primary}
      </div>
      {secondary && secondary !== primary && (
        <div
          className={`small muted ${secondaryRtl ? 'ur' : ''}`}
          style={{ marginTop: 2, textAlign: secondaryRtl ? 'right' : 'left' }}
        >
          {secondary}
        </div>
      )}
    </div>
  );
}
