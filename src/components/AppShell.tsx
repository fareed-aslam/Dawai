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
import { BarcodeScannerModal } from './BarcodeScannerModal';
import { OcrPrescriptionModal } from './OcrPrescriptionModal';

const NAV_ITEMS = [
  { href: '/', key: 'search', icon: Search },
  { href: '/cabinet', key: 'cabinet', shortKey: 'nav_cabinet_s', icon: Pill },
  { href: '/prescriptions', key: 'rx', shortKey: 'nav_rx_s', icon: ClipboardList },
  { href: '/reminders', key: 'reminders', shortKey: 'nav_reminders_s', icon: Bell },
  { href: '/safety', key: 'safety', icon: ShieldCheck },
  { href: '/about', key: 'about', icon: Info },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    lang,
    setLang,
    t,
    unreadCount,
    setInboxOpen,
    setShortcutsOpen,
    setScannerOpen,
    setTourOpen,
    setAddModalBrandId,
    setOcrModalOpen,
  } = useDawai();

  const pathname = usePathname();
  const router = useRouter();
  const miniSearchRef = useRef<HTMLInputElement | null>(null);
  const goPendingRef = useRef(false);
  const goTimerRef = useRef<number | null>(null);

  const isHome = pathname === '/';

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/' || pathname.startsWith('/molecule/') || pathname.startsWith('/class/');
    }
    return pathname === href || pathname.startsWith(href + '/');
  };

  // Global keyboard shortcuts identical to index.html
  useEffect(() => {
    const GO_MAP: Record<string, string> = {
      s: '/',
      m: '/cabinet',
      p: '/prescriptions',
      r: '/reminders',
      f: '/safety',
      t: '/settings',
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);

      if (e.key === 'Escape') {
        setInboxOpen(false);
        setShortcutsOpen(false);
        setScannerOpen(false);
        setTourOpen(false);
        setAddModalBrandId(null);
        setOcrModalOpen(false);
        return;
      }

      if (e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        const idx = LANGS.findIndex(x => x.code === lang);
        const next = LANGS[(idx + 1) % LANGS.length].code;
        setLang(next);
        return;
      }

      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        const heroInput = document.querySelector<HTMLInputElement>('.sbox.hero-s input');
        if (heroInput) heroInput.focus();
        else miniSearchRef.current?.focus();
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (goPendingRef.current && GO_MAP[e.key]) {
        goPendingRef.current = false;
        router.push(GO_MAP[e.key]);
      } else if (e.key === 'g') {
        goPendingRef.current = true;
        if (goTimerRef.current) clearTimeout(goTimerRef.current);
        goTimerRef.current = window.setTimeout(() => {
          goPendingRef.current = false;
        }, 1200);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lang, router, setAddModalBrandId, setInboxOpen, setLang, setOcrModalOpen, setScannerOpen, setShortcutsOpen, setTourOpen]);

  return (
    <>
      <header className="top noprint">
        <div className="in">
          <Link className="brand" href="/" aria-label="Dawai home">
            <span className="logo" aria-hidden="true">
              <Pill size={20} strokeWidth={2.3} />
            </span>
            <span>
              <b>Dawai</b>
              <small>{t('tagline')}</small>
            </span>
          </Link>

          <nav className="nav" aria-label="Main">
            {NAV_ITEMS.map(({ href, key, shortKey, icon: Icon }) => (
              <Link key={href} href={href} className={isActive(href) ? 'on' : ''}>
                <Icon size={16} />
                <span className="lg">{t('nav_' + key)}</span>
                <span className="sm">{shortKey ? t(shortKey) : t('nav_' + key)}</span>
              </Link>
            ))}
          </nav>

          <div style={{ flex: 1 }} />

          {!isHome && <SearchBox variant="mini" inputRef={miniSearchRef} />}

          <button
            type="button"
            className="ibtn"
            onClick={() => setInboxOpen(true)}
            aria-label={t('inbox')}
            title={t('inbox')}
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </button>

          <Link
            href="/settings"
            className={`ibtn ${pathname === '/settings' ? 'on' : ''}`}
            aria-label={t('nav_settings')}
            title={t('nav_settings')}
          >
            <Settings size={18} />
          </Link>

          <select
            className="lang-sel"
            value={lang}
            onChange={e => setLang(e.target.value as Lang)}
            aria-label={t('set_lang')}
            title="Switch language (Alt+L)"
          >
            {LANGS.map(l => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="app-main enter">{children}</main>

      <AddCabinetModal />
      <BarcodeScannerModal />
      <OcrPrescriptionModal />
      <InboxModal />
      <TourModal />
      <ShortcutsModal />
      <ToastStack />
    </>
  );
}
