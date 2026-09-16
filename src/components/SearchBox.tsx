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
}) {
  const { searchIndex, pushRecent, setScannerOpen, t, toast } = useDawai();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState(0);
  const localRef = useRef<HTMLInputElement | null>(null);
  const ref = inputRef || localRef;

  const items = useMemo(() => suggestItems(query, searchIndex), [query, searchIndex]);

  const pick = (it: SearchSuggestion) => {
    setQuery('');
    setOpen(false);
    ref.current?.blur();
    if (it.type === 'class' && it.tc) {
      router.push(`/class/${it.tc}`);
      return;
    }
    if (it.mol) {
      pushRecent(it.label, it.mol, it.brand);
      const q = it.brand ? `?ref=${encodeURIComponent(it.brand)}` : '';
      router.push(`/molecule/${it.mol}${q}`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCur(c => Math.min(items.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCur(c => Math.max(0, c - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items.length) pick(items[Math.max(0, Math.min(cur, items.length - 1))]);
      else toast(t('no_rows'));
    } else if (e.key === 'Escape') {
      setOpen(false);
      ref.current?.blur();
    }
  };

  return (
    <div className={`sbox ${variant === 'hero' ? 'hero-s' : 'mini'}`} role="search">
      <Search size={variant === 'hero' ? 21 : 17} style={{ color: 'var(--muted)', flexShrink: 0 }} />
      <input
        ref={ref}
        type="search"
        value={query}
        onChange={e => {
          setQuery(e.target.value);
          setCur(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 140)}
        onKeyDown={onKeyDown}
        placeholder={t('search_ph')}
        aria-label={t('nav_search')}
        autoComplete="off"
      />
      {variant === 'hero' && (
        <button
          type="button"
          className="scan"
          onClick={() => setScannerOpen(true)}
          title={t('sc_title')}
          aria-label={t('sc_title')}
        >
          <ScanLine size={18} />
          <span>{t('scan')}</span>
        </button>
      )}
      {open && items.length > 0 && (
        <div className="suggest" role="listbox">
          {items.map((it, i) => (
            <button
              key={`${it.type}-${it.label}-${i}`}
              type="button"
              role="option"
              aria-selected={i === cur}
              className={`it ${i === cur ? 'on' : ''}`}
              onMouseDown={e => {
                e.preventDefault();
                pick(it);
              }}
            >
              <span className={`k ${it.type}`}>{it.type}</span>
              <div>
                <b style={{ display: 'block' }}>{it.label}</b>
                <span className="small muted">{it.sub}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
