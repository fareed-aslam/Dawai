'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import moleculesSeed from '@/data/seed/molecules.json';
import brandRowsSeed from '@/data/seed/brandRows.json';
import seedLogRows from '@/data/seed/seedLogRows.json';
import { GTIN_EXTENDED } from '@/data/gtinExtended';
import type {
  AbxCourse,
  AppSettings,
  Brand,
  BrandRow,
  CabinetItem,
  CrowdUser,
  DrapImportStore,
  FamilyProfile,
  InboxMessage,
  Lang,
  Molecule,
  Prescription,
  PriceObservation,
  RecentSearch,
  SearchSuggestion,
} from '@/types/dawai';
import { isRtl, translate } from '@/i18n';
import {
  addDays,
  brandFromRow,
  daysAgo,
  dkey,
  fill,
  store,
  todayDate,
  uid,
} from '@/lib/utils';
import {
  buildSearchIndex,
  cheapestEq,
  checkInteractions,
  courseActive,
  courseStats,
  daysOfStock,
  doseKey,
  expiryStatus,
  personKey,
  scheduledOn,
  STD_TIMES,
  whoLabel,
} from '@/lib/domain';

interface ToastItem {
  id: string;
  msg: string;
  type: '' | 'ok' | 'bad';
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface DawaiContextValue {
  hydrated: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  settings: AppSettings;
  updateSettings: (next: Partial<AppSettings>) => void;

  // Dataset (seed + DRAP imported molecules & brands)
  molecules: Molecule[];
  molMap: Record<string, Molecule>;
  brands: Brand[];
  brMap: Record<string, Brand>;
  searchIndex: SearchSuggestion[];
  drap: DrapImportStore | null;
  applyDrapImport: (rows: BrandRow[], newMols: Molecule[], gtinMap: Record<string, string>) => void;
  removeDrapImport: () => void;

  // GTIN barcodes
  gtinMap: Record<string, string>;
  linkGtin: (code: string, brandId: string) => void;

  // Recent searches
  recent: RecentSearch[];
  pushRecent: (label: string, mol: string, brand?: string) => void;
  clearRecent: () => void;

  // Prices (seed + local + crowd synced)
  localPrices: PriceObservation[];
  communityPrices: PriceObservation[];
  allPrices: PriceObservation[];
  crowdUser: CrowdUser | null;
  setCrowdUser: (u: CrowdUser | null) => void;
  addPriceObservation: (obs: Omit<PriceObservation, 'id' | 'date'>) => Promise<{
    entry: PriceObservation;
    outlierFlagged?: boolean;
    reason?: string;
  }>;
  syncCommunityPrices: () => Promise<void>;
  moderatePrice: (id: string, status: 'approved' | 'rejected') => Promise<void>;

  // Cabinet, Extras, Family, Rx, Abx, Taken, Checks
  cabinet: CabinetItem[];
  setCabinet: (items: CabinetItem[]) => void;
  addCabinetItem: (item: Omit<CabinetItem, 'id' | 'added'>) => CabinetItem;
  removeCabinetItem: (id: string) => void;
  updateCabinetItem: (id: string, patch: Partial<CabinetItem>) => void;
  extras: Record<string, string[]>;
  toggleExtra: (pKey: string, extraId: string) => void;
  family: FamilyProfile[];
  saveFamilyProfile: (profile: Omit<FamilyProfile, 'id'> & { id?: string }) => void;
  removeFamilyProfile: (id: string) => void;
  prescriptions: Prescription[];
  savePrescription: (rx: Omit<Prescription, 'id'> & { id?: string }) => Prescription;
  removePrescription: (id: string) => void;
  sendPrescriptionToReminders: (rxId: string) => void;
  abxCourses: AbxCourse[];
  addAbxCourse: (data: { brand: string; who: CabinetItem['who']; name: string; days: number; perDay: number; start?: string; itemId?: string }) => void;
  stopAbxCourse: (id: string) => void;
  removeAbxCourse: (id: string) => void;
  abxQuizBest: number | null;
  setAbxQuizBest: (score: number) => void;
  taken: Record<string, string[]>;
  toggleTaken: (day: string, dKey: string) => void;
  safetyChecks: boolean[];
  setSafetyChecks: (arr: boolean[]) => void;

  // Inbox, Tour, Demo, Reset, Export/Import
  inbox: InboxMessage[];
  unreadCount: number;
  markInboxRead: (id?: string) => void;
  clearInbox: () => void;
  tourDone: boolean;
  dismissTour: () => void;
  isDemo: boolean;
  loadDemo: () => void;
  clearDemo: () => void;
  resetAll: () => void;
  exportBackupData: () => string;
  importBackupData: (jsonStr: string) => boolean;

  // Modals & UI helpers
  toasts: ToastItem[];
  toast: (msg: string, type?: '' | 'ok' | 'bad') => void;
  scannerOpen: boolean;
  setScannerOpen: (open: boolean) => void;
  inboxOpen: boolean;
  setInboxOpen: (open: boolean) => void;
  tourOpen: boolean;
  setTourOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  addModalBrandId: string | null;
  setAddModalBrandId: (brandId: string | null) => void;
  ocrModalOpen: boolean;
  setOcrModalOpen: (open: boolean) => void;
  ocrDraftRx: Partial<Prescription> | null;
  setOcrDraftRx: (draft: Partial<Prescription> | null) => void;

  // PWA & Service Worker
  swActive: boolean;
  canInstallPwa: boolean;
  installPwa: () => Promise<void>;
  scheduleBackgroundNotifs: () => void;
}

const DawaiContext = createContext<DawaiContextValue | null>(null);

const BASE_MOLECULES = moleculesSeed as Molecule[];
const BASE_BRAND_ROWS = brandRowsSeed as BrandRow[];

function makeSeedLogs(): PriceObservation[] {
  return (seedLogRows as [string, number, string, string, number][]).map(
    ([brand, price, pharmacy, city, ago]) => ({
      id: `s-${brand}-${ago}`,
      brand,
      price,
      pharmacy,
      city,
      date: dkey(daysAgo(ago)),
      seed: true,
      source: 'seed',
      status: 'approved',
    })
  );
}

export function DawaiProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Lang>('en');
  const [settings, setSettingsState] = useState<AppSettings>({ text: 'normal', motion: 'auto' });
  const [drap, setDrap] = useState<DrapImportStore | null>(null);
  const [userGtin, setUserGtin] = useState<Record<string, string>>({});
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const [localPrices, setLocalPrices] = useState<PriceObservation[]>([]);
  const [communityPrices, setCommunityPrices] = useState<PriceObservation[]>([]);
  const [crowdUser, setCrowdUserState] = useState<CrowdUser | null>(null);

  const [cabinet, setCabinetState] = useState<CabinetItem[]>([]);
  const [extras, setExtrasState] = useState<Record<string, string[]>>({});
  const [family, setFamilyState] = useState<FamilyProfile[]>([]);
  const [prescriptions, setPrescriptionsState] = useState<Prescription[]>([]);
  const [abxCourses, setAbxCoursesState] = useState<AbxCourse[]>([]);
  const [abxQuizBest, setAbxQuizBestState] = useState<number | null>(null);
  const [taken, setTakenState] = useState<Record<string, string[]>>({});
  const [safetyChecks, setSafetyChecksState] = useState<boolean[]>(Array(8).fill(false));
  const [inbox, setInboxState] = useState<InboxMessage[]>([]);
  const [tourDone, setTourDone] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Global overlays
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [addModalBrandId, setAddModalBrandId] = useState<string | null>(null);
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [ocrDraftRx, setOcrDraftRx] = useState<Partial<Prescription> | null>(null);

  // PWA & SW
  const [swActive, setSwActive] = useState(false);
  const installPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstallPwa, setCanInstallPwa] = useState(false);

  const t = useCallback((k: string) => translate(lang, k), [lang]);

  const toast = useCallback((msg: string, type: '' | 'ok' | 'bad' = '') => {
    const id = uid();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(x => x.id !== id));
    }, 3200);
  }, []);

  // Hydrate from localStorage (`dawai:*`) on mount
  useEffect(() => {
    const savedLang = store.get<Lang>('lang', 'en');
    setLangState(['en', 'ur', 'sd', 'ps'].includes(savedLang) ? savedLang : 'en');
    setSettingsState(store.get<AppSettings>('settings', { text: 'normal', motion: 'auto' }));
    setDrap(store.get<DrapImportStore | null>('drap', null));
    setUserGtin(store.get<Record<string, string>>('gtin', {}));
    setRecent(store.get<RecentSearch[]>('recent', []));
    setLocalPrices(store.get<PriceObservation[]>('pricelog', []));
    setCrowdUserState(store.get<CrowdUser | null>('crowd_user', null));
    setCabinetState(store.get<CabinetItem[]>('cabinet', []));
    setExtrasState(store.get<Record<string, string[]>>('extras', {}));
    setFamilyState(store.get<FamilyProfile[]>('family', []));
    setPrescriptionsState(store.get<Prescription[]>('rx', []));
    setAbxCoursesState(store.get<AbxCourse[]>('abx', []));
    setAbxQuizBestState(store.get<number | null>('abxquiz', null));
    setTakenState(store.get<Record<string, string[]>>('taken', {}));
    const savedChecks = store.get<boolean[]>('checks', []);
    setSafetyChecksState(savedChecks.length === 8 ? savedChecks : Array(8).fill(false));
    const savedInbox = store.get<InboxMessage[]>('inbox', []);
    if (!savedInbox.length) {
      const welcome: InboxMessage = {
        id: uid(),
        key: 'welcome',
        type: 'info',
        title: translate(savedLang, 'in_welcome'),
        body: translate(savedLang, 'in_welcome_b'),
        href: '/',
        when: dkey(todayDate()),
        read: false,
      };
      setInboxState([welcome]);
      store.set('inbox', [welcome]);
    } else {
      setInboxState(savedInbox);
    }
    setTourDone(!!store.get<string | null>('tour', null));
    setIsDemo(!!store.get<boolean>('demo', false));
    setHydrated(true);
  }, []);

  // Apply lang, RTL dir, text size, motion attributes to <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr';
    document.documentElement.dataset.text = settings.text === 'large' ? 'large' : 'normal';
    document.documentElement.dataset.motion = settings.motion === 'reduce' ? 'reduce' : 'auto';
  }, [lang, settings]);

  // Register Service Worker + listen for PWA install prompt
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => setSwActive(true))
        .catch(() => setSwActive(false));
    }
    const handler = (e: Event) => {
      e.preventDefault();
      installPromptRef.current = e as BeforeInstallPromptEvent;
      setCanInstallPwa(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Fetch community crowd-sourced prices from Next.js API
  const syncCommunityPrices = useCallback(async () => {
    try {
      const res = await fetch('/api/prices?includePending=true', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.observations)) {
        setCommunityPrices(data.observations);
      }
    } catch {
      // Offline fallback: keep seed + local prices
    }
  }, []);

  useEffect(() => {
    syncCommunityPrices();
  }, [syncCommunityPrices]);

  // Build combined molecules & brands (seed + imported DRAP rows & new molecules!)
  const molecules = useMemo(() => {
    const importedMols = drap?.molecules || [];
    const ids = new Set(BASE_MOLECULES.map(m => m.id));
    const extrasMols = importedMols.filter(m => !ids.has(m.id));
    return [...BASE_MOLECULES, ...extrasMols];
  }, [drap]);

  const molMap = useMemo(
    () => Object.fromEntries(molecules.map(m => [m.id, m])),
    [molecules]
  );

  const brands = useMemo(() => {
    const base = BASE_BRAND_ROWS.map(r => brandFromRow(r, false));
    const ids = new Set(base.map(b => b.id));
    const imported = (drap?.rows || []).map(r => brandFromRow(r, true)).filter(b => {
      if (!molMap[b.mol] || ids.has(b.id)) return false;
      ids.add(b.id);
      return true;
    });
    return [...base, ...imported];
  }, [drap, molMap]);

  const brMap = useMemo(
    () => Object.fromEntries(brands.map(b => [b.id, b])),
    [brands]
  );

  const searchIndex = useMemo(
    () => buildSearchIndex(molecules, brands, molMap, lang),
    [molecules, brands, molMap, lang]
  );

  const gtinMap = useMemo(() => ({ ...GTIN_EXTENDED, ...userGtin }), [userGtin]);

  const allPrices = useMemo(() => {
    const base = communityPrices.length ? communityPrices : makeSeedLogs();
    const seen = new Set(base.map(p => p.id));
    const merged = [...base];
    localPrices.forEach(lp => {
      if (!seen.has(lp.id)) {
        seen.add(lp.id);
        merged.unshift(lp);
      }
    });
    return merged.filter(r => brMap[r.brand]);
  }, [communityPrices, localPrices, brMap]);

  // Setters persisted to localStorage
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    store.set('lang', l);
  }, []);

  const updateSettings = useCallback((next: Partial<AppSettings>) => {
    setSettingsState(prev => {
      const merged = { ...prev, ...next };
      store.set('settings', merged);
      return merged;
    });
  }, []);

  const applyDrapImport = useCallback(
    (rows: BrandRow[], newMols: Molecule[], newGtin: Record<string, string>) => {
      const existing = store.get<DrapImportStore | null>('drap', null);
      const mergedRows = [...(existing?.rows || []), ...rows];
      const existingMols = existing?.molecules || [];
      const molIds = new Set(existingMols.map(m => m.id));
      const mergedMols = [...existingMols, ...newMols.filter(m => !molIds.has(m.id))];
      const next: DrapImportStore = {
        asOf: dkey(todayDate()),
        rows: mergedRows,
        molecules: mergedMols,
      };
      setDrap(next);
      store.set('drap', next);
      if (Object.keys(newGtin).length) {
        setUserGtin(prev => {
          const merged = { ...prev, ...newGtin };
          store.set('gtin', merged);
          return merged;
        });
      }
    },
    []
  );

  const removeDrapImport = useCallback(() => {
    setDrap(null);
    store.del('drap');
  }, []);

  const linkGtin = useCallback((code: string, brandId: string) => {
    setUserGtin(prev => {
      const next = { ...prev, [code]: brandId };
      store.set('gtin', next);
      return next;
    });
  }, []);

  const pushRecent = useCallback((label: string, mol: string, brand?: string) => {
    setRecent(prev => {
      const next = [{ label, mol, brand }, ...prev.filter(x => x.label !== label)].slice(0, 8);
      store.set('recent', next);
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecent([]);
    store.set('recent', []);
  }, []);

  const setCrowdUser = useCallback((u: CrowdUser | null) => {
    setCrowdUserState(u);
    if (u) store.set('crowd_user', u);
    else store.del('crowd_user');
  }, []);

  const addPriceObservation = useCallback(
    async (obs: Omit<PriceObservation, 'id' | 'date'>) => {
      const fallbackEntry: PriceObservation = {
        ...obs,
        id: uid(),
        date: dkey(todayDate()),
        source: 'local',
        status: 'approved',
      };
      try {
        const res = await fetch('/api/prices', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(crowdUser?.token ? { Authorization: `Bearer ${crowdUser.token}` } : {}),
          },
          body: JSON.stringify(obs),
        });
        if (res.ok) {
          const data = await res.json();
          const entry = data.entry as PriceObservation;
          await syncCommunityPrices();
          return {
            entry,
            outlierFlagged: Boolean(data.mad?.isOutlier),
            reason: data.mad?.reason as string | undefined,
          };
        }
      } catch {}
      // Offline fallback to local storage
      setLocalPrices(prev => {
        const next = [fallbackEntry, ...prev];
        store.set('pricelog', next);
        return next;
      });
      return { entry: fallbackEntry };
    },
    [crowdUser, syncCommunityPrices]
  );

  const moderatePrice = useCallback(
    async (id: string, status: 'approved' | 'rejected') => {
      const res = await fetch(`/api/prices/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await syncCommunityPrices();
      }
    },
    [syncCommunityPrices]
  );

  // Inbox notification helper
  const notify = useCallback((msg: Omit<InboxMessage, 'id' | 'when' | 'read'>) => {
    setInboxState(prev => {
      if (msg.key && prev.some(n => n.key === msg.key)) return prev;
      const item: InboxMessage = {
        ...msg,
        id: uid(),
        when: dkey(todayDate()),
        read: false,
      };
      const next = [item, ...prev].slice(0, 40);
      store.set('inbox', next);
      return next;
    });
  }, []);

  // Scan alerts whenever cabinet / abx / taken change
  const runAlertScan = useCallback(
    (cab: CabinetItem[], ex: Record<string, string[]>, courses: AbxCourse[], tk: Record<string, string[]>) => {
      cab.forEach(it => {
        const b = brMap[it.brand];
        if (!b) return;
        const exp = expiryStatus(it.expiry);
        if (exp.status === 'expired') {
          notify({
            key: `exp:${it.id}`,
            type: 'alert',
            title: fill(t('in_expired'), { name: b.name }),
            body: t('in_expired_b'),
            href: '/cabinet?tab=stock',
          });
        } else if (exp.daysLeft != null && exp.daysLeft <= 30) {
          notify({
            key: `soon:${it.id}`,
            type: 'warn',
            title: fill(t('in_soon'), { name: b.name }),
            body: t('in_soon_b'),
            href: '/cabinet?tab=stock',
          });
        }
        const dos = daysOfStock(it);
        if (dos != null && dos <= 7 && courseActive(it)) {
          const alt = cheapestEq(b, brands);
          notify({
            key: `refill:${it.id}`,
            type: 'warn',
            title: fill(t('in_refill'), { name: b.name, n: dos }),
            body: fill(t('in_refill_b'), { alt: alt.name }),
            href: '/cabinet?tab=stock',
          });
        }
      });

      // High-severity interactions per person
      const groups: Record<string, CabinetItem[]> = {};
      cab.filter(c => courseActive(c)).forEach(it => {
        (groups[personKey(it)] ||= []).push(it);
      });
      Object.entries(groups).forEach(([pk, items]) => {
        const warns = checkInteractions(items, ex[pk] || [], molMap, brMap);
        if (warns.some(w => w.sev === 'high')) {
          notify({
            key: `inter:${pk}:${warns.length}`,
            type: 'alert',
            title: fill(t('in_inter'), { who: whoLabel(items[0], lang) }),
            body: t('in_inter_b'),
            href: '/cabinet',
          });
        }
      });

      // Antibiotic courses ending today or late
      const todayStr = dkey(todayDate());
      courses.forEach(c => {
        const b = brMap[c.brand];
        if (!b) return;
        const st = courseStats(c, tk);
        if (st.endStr === todayStr && !c.stopped) {
          notify({
            key: `abxend:${c.id}`,
            type: 'info',
            title: fill(t('in_abx_end'), { name: b.name }),
            body: t('in_abx_end_b'),
            href: '/prescriptions?tab=abx',
          });
        } else if (st.status === 'late') {
          notify({
            key: `abxlate:${c.id}`,
            type: 'warn',
            title: fill(t('in_abx_late'), { name: b.name }),
            body: t('in_abx_late_b'),
            href: '/prescriptions?tab=abx',
          });
        }
      });
    },
    [brMap, brands, lang, molMap, notify, t]
  );

  const setCabinet = useCallback((items: CabinetItem[]) => {
    setCabinetState(items);
    store.set('cabinet', items);
  }, []);

  const addCabinetItem = useCallback(
    (item: Omit<CabinetItem, 'id' | 'added'>): CabinetItem => {
      const full: CabinetItem = { ...item, id: uid(), added: dkey(todayDate()) };
      setCabinetState(prev => {
        const next = [...prev, full];
        store.set('cabinet', next);
        runAlertScan(next, extras, abxCourses, taken);
        return next;
      });
      return full;
    },
    [abxCourses, extras, runAlertScan, taken]
  );

  const removeCabinetItem = useCallback((id: string) => {
    setCabinetState(prev => {
      const next = prev.filter(it => it.id !== id);
      store.set('cabinet', next);
      return next;
    });
  }, []);

  const updateCabinetItem = useCallback((id: string, patch: Partial<CabinetItem>) => {
    setCabinetState(prev => {
      const next = prev.map(it => (it.id === id ? { ...it, ...patch } : it));
      store.set('cabinet', next);
      return next;
    });
  }, []);

  const toggleExtra = useCallback((pKey: string, extraId: string) => {
    setExtrasState(prev => {
      const list = prev[pKey] || [];
      const next = {
        ...prev,
        [pKey]: list.includes(extraId) ? list.filter(x => x !== extraId) : [...list, extraId],
      };
      store.set('extras', next);
      return next;
    });
  }, []);

  const saveFamilyProfile = useCallback((profile: Omit<FamilyProfile, 'id'> & { id?: string }) => {
    setFamilyState(prev => {
      const next = profile.id
        ? prev.map(p => (p.id === profile.id ? ({ ...profile, id: profile.id } as FamilyProfile) : p))
        : [...prev, { ...profile, id: uid() }];
      store.set('family', next);
      return next;
    });
  }, []);

  const removeFamilyProfile = useCallback((id: string) => {
    setFamilyState(prev => {
      const next = prev.filter(p => p.id !== id);
      store.set('family', next);
      return next;
    });
  }, []);

  const savePrescription = useCallback((rx: Omit<Prescription, 'id'> & { id?: string }): Prescription => {
    const full: Prescription = rx.id
      ? ({ ...rx, id: rx.id } as Prescription)
      : { ...rx, id: uid() };
    setPrescriptionsState(prev => {
      const next = rx.id ? prev.map(p => (p.id === rx.id ? full : p)) : [full, ...prev];
      store.set('rx', next);
      return next;
    });
    notify({
      key: `rx:${full.id}`,
      type: 'info',
      title: fill(t('in_rx'), { who: whoLabel(full, lang) }),
      body: t('in_rx_b'),
      href: '/prescriptions',
    });
    return full;
  }, [lang, notify, t]);

  const removePrescription = useCallback((id: string) => {
    setPrescriptionsState(prev => {
      const next = prev.filter(r => r.id !== id);
      store.set('rx', next);
      return next;
    });
  }, []);

  const addAbxCourse = useCallback(
    (data: { brand: string; who: CabinetItem['who']; name: string; days: number; perDay: number; start?: string; itemId?: string }) => {
      const start = data.start || dkey(todayDate());
      const until = dkey(addDays(start, Math.max(0, data.days - 1)));
      let itemId = data.itemId;
      if (!itemId) {
        const added = addCabinetItem({
          brand: data.brand,
          dose: data.perDay,
          who: data.who,
          name: data.name,
          times: STD_TIMES[Math.min(4, Math.max(1, data.perDay))] || ['08:00'],
          until,
        });
        itemId = added.id;
      }
      const course: AbxCourse = {
        id: uid(),
        brand: data.brand,
        who: data.who,
        name: data.name,
        start,
        days: data.days,
        perDay: data.perDay,
        itemId,
      };
      setAbxCoursesState(prev => {
        const next = [course, ...prev];
        store.set('abx', next);
        return next;
      });
    },
    [addCabinetItem]
  );

  const sendPrescriptionToReminders = useCallback(
    (rxId: string) => {
      const rx = prescriptions.find(r => r.id === rxId);
      if (!rx) return;
      const newCabItems: CabinetItem[] = [];
      const newCourses: AbxCourse[] = [];

      rx.items.forEach(line => {
        const b = brMap[line.brand];
        if (!b) return;
        const times = STD_TIMES[Math.min(4, Math.max(1, line.freq))] || ['08:00'];
        const until = dkey(addDays(line.start, Math.max(0, line.days - 1)));
        const cabItem: CabinetItem = {
          id: uid(),
          brand: line.brand,
          dose: line.dose * line.freq,
          who: rx.who,
          name: rx.name,
          times,
          added: line.start,
          until,
          rxId: rx.id,
        };
        newCabItems.push(cabItem);
        if (molMap[b.mol]?.abx) {
          newCourses.push({
            id: uid(),
            brand: line.brand,
            who: rx.who,
            name: rx.name,
            start: line.start,
            days: line.days,
            perDay: line.freq,
            itemId: cabItem.id,
          });
        }
      });

      setCabinetState(prev => {
        const next = [...prev, ...newCabItems];
        store.set('cabinet', next);
        return next;
      });
      if (newCourses.length) {
        setAbxCoursesState(prev => {
          const next = [...newCourses, ...prev];
          store.set('abx', next);
          return next;
        });
      }
      setPrescriptionsState(prev => {
        const next = prev.map(r => (r.id === rxId ? { ...r, sent: true } : r));
        store.set('rx', next);
        return next;
      });
      toast(
        newCourses.length ? `${t('rx_sent_ok')} · ${t('rx_abx_note')}` : t('rx_sent_ok'),
        'ok'
      );
    },
    [brMap, molMap, prescriptions, t, toast]
  );

  const stopAbxCourse = useCallback((id: string) => {
    const todayStr = dkey(todayDate());
    let targetItemId = '';
    setAbxCoursesState(prev => {
      const next = prev.map(c => {
        if (c.id === id) {
          targetItemId = c.itemId;
          return { ...c, stopped: todayStr };
        }
        return c;
      });
      store.set('abx', next);
      return next;
    });
    if (targetItemId) {
      updateCabinetItem(targetItemId, { until: dkey(daysAgo(1)) });
    }
  }, [updateCabinetItem]);

  const removeAbxCourse = useCallback((id: string) => {
    setAbxCoursesState(prev => {
      const next = prev.filter(c => c.id !== id);
      store.set('abx', next);
      return next;
    });
  }, []);

  const setAbxQuizBest = useCallback((score: number) => {
    setAbxQuizBestState(prev => {
      const best = prev == null ? score : Math.max(prev, score);
      store.set('abxquiz', best);
      return best;
    });
  }, []);

  const toggleTaken = useCallback((day: string, dKeyStr: string) => {
    setTakenState(prev => {
      const list = prev[day] || [];
      const next = {
        ...prev,
        [day]: list.includes(dKeyStr) ? list.filter(x => x !== dKeyStr) : [...list, dKeyStr],
      };
      store.set('taken', next);
      return next;
    });
  }, []);

  const setSafetyChecks = useCallback((arr: boolean[]) => {
    setSafetyChecksState(arr);
    store.set('checks', arr);
  }, []);

  const markInboxRead = useCallback((id?: string) => {
    setInboxState(prev => {
      const next = prev.map(n => (!id || n.id === id ? { ...n, read: true } : n));
      store.set('inbox', next);
      return next;
    });
  }, []);

  const clearInbox = useCallback(() => {
    setInboxState([]);
    store.set('inbox', []);
  }, []);

  const dismissTour = useCallback(() => {
    setTourDone(true);
    store.set('tour', 'done');
  }, []);

  // Demo Household (same rich 3-person household + prescription + 3 antibiotic courses + 6-day history)
  const loadDemo = useCallback(() => {
    const items: CabinetItem[] = [
      { id: uid(), brand: 'glucophage-500-mg-tablet', dose: 2, who: 'ammi', name: '', times: ['08:00', '20:00'], added: dkey(daysAgo(7)), expiry: '2027-03', qty: 46 },
      { id: uid(), brand: 'lipitor-20-mg-tablet', dose: 1, who: 'ammi', name: '', times: ['22:00'], added: dkey(daysAgo(7)), expiry: '2026-08', qty: 4 },
      { id: uid(), brand: 'loprin-75-mg-tablet', dose: 1, who: 'abbu', name: '', times: ['09:00'], added: dkey(daysAgo(7)), expiry: '2026-11', qty: 18 },
      { id: uid(), brand: 'brufen-400-mg-tablet', dose: 2, who: 'abbu', name: '', times: ['09:00', '21:00'], added: dkey(daysAgo(7)), expiry: '2028-01', qty: 5 },
      { id: uid(), brand: 'eziday-50-mg-tablet', dose: 1, who: 'abbu', name: '', times: ['09:00'], added: dkey(daysAgo(7)), expiry: '2027-06', qty: 10 },
      { id: uid(), brand: 'calpol-120-mg-5-ml-syrup', dose: 3, who: 'child', name: '', times: ['08:00', '14:00', '20:00'], added: dkey(daysAgo(7)), expiry: '2027-01', qty: 9, opened: dkey(daysAgo(40)) },
    ];

    const demoAbxActiveItem: CabinetItem = {
      id: uid(),
      brand: 'augmentin-625-mg-tablet',
      dose: 2,
      who: 'me',
      name: '',
      times: ['08:00', '20:00'],
      added: dkey(daysAgo(2)),
      until: dkey(addDays(todayDate(), 4)),
      expiry: '2027-09',
      qty: 10,
    };
    const allItems = [...items, demoAbxActiveItem];

    const demoFam: FamilyProfile[] = [
      { id: uid(), who: 'ammi', name: 'Ammi', age: 'adult', sex: 'f', pregnant: false, lactating: false, allergies: [], conditions: ['diabetes'], notes: 'HbA1c review due in December.' },
      { id: uid(), who: 'abbu', name: 'Abbu', age: 'senior', sex: 'm', pregnant: false, lactating: false, allergies: ['sulfa'], conditions: ['ulcer', 'asthma'], notes: 'Had a stomach bleed in 2023.' },
      { id: uid(), who: 'child', name: 'Child', age: 'child', sex: 'm', pregnant: false, lactating: false, allergies: [], conditions: [], notes: 'Weight 18 kg.' },
    ];

    const demoRx: Prescription[] = [
      {
        id: uid(),
        who: 'child',
        name: '',
        doctor: 'Dr. Ayesha Mahmood (Paediatric OPD)',
        date: dkey(daysAgo(2)),
        dx: 'Ear infection & fever',
        sent: true,
        items: [
          { brand: 'amoxil-250-mg-5-ml-suspension', dose: 1, freq: 3, days: 7, start: dkey(daysAgo(2)) },
          { brand: 'calpol-120-mg-5-ml-syrup', dose: 1, freq: 3, days: 5, start: dkey(daysAgo(2)) },
        ],
      },
    ];

    const doneItemId = uid();
    const stoppedItemId = uid();
    const demoAbx: AbxCourse[] = [
      { id: uid(), brand: 'augmentin-625-mg-tablet', who: 'me', name: '', start: dkey(daysAgo(2)), days: 7, perDay: 2, itemId: demoAbxActiveItem.id },
      { id: uid(), brand: 'azitma-500-mg-tablet', who: 'ammi', name: '', start: dkey(daysAgo(20)), days: 3, perDay: 1, itemId: doneItemId },
      { id: uid(), brand: 'ciproxin-500-mg-tablet', who: 'abbu', name: '', start: dkey(daysAgo(40)), days: 5, perDay: 2, itemId: stoppedItemId, stopped: dkey(daysAgo(38)) },
    ];

    const tk: Record<string, string[]> = {};
    const keys = items.flatMap(it => it.times.map(tm => doseKey(it, tm)));
    for (let i = 1; i <= 6; i++) {
      tk[dkey(daysAgo(i))] = i === 3 || i === 5 ? keys.filter((_, j) => j % 3 !== 0) : [...keys];
    }
    // Tick active antibiotic doses for past 2 days
    for (let i = 1; i <= 2; i++) {
      const k = dkey(daysAgo(i));
      tk[k] = [...(tk[k] || []), doseKey(demoAbxActiveItem, '08:00'), doseKey(demoAbxActiveItem, '20:00')];
    }
    // Tick completed course
    for (let i = 0; i < 3; i++) {
      const k = dkey(daysAgo(20 - i));
      tk[k] = [...(tk[k] || []), `${doneItemId}@08:00`];
    }
    // Tick partial stopped course
    tk[dkey(daysAgo(40))] = [`${stoppedItemId}@08:00`, `${stoppedItemId}@20:00`];
    tk[dkey(daysAgo(39))] = [`${stoppedItemId}@08:00`];

    const ex = { abbu: ['antacid'] };

    setCabinetState(allItems);
    store.set('cabinet', allItems);
    setExtrasState(ex);
    store.set('extras', ex);
    setFamilyState(demoFam);
    store.set('family', demoFam);
    setPrescriptionsState(demoRx);
    store.set('rx', demoRx);
    setAbxCoursesState(demoAbx);
    store.set('abx', demoAbx);
    setTakenState(tk);
    store.set('taken', tk);
    setIsDemo(true);
    store.set('demo', true);
    runAlertScan(allItems, ex, demoAbx, tk);
    toast('Demo household loaded across Cabinet, Family, Rx, Antibiotics & Reminders', 'ok');
  }, [runAlertScan, toast]);

  const clearDemo = useCallback(() => {
    ['cabinet', 'extras', 'taken', 'family', 'rx', 'abx', 'demo', 'inbox'].forEach(k => store.del(k));
    setCabinetState([]);
    setExtrasState({});
    setTakenState({});
    setFamilyState([]);
    setPrescriptionsState([]);
    setAbxCoursesState([]);
    setInboxState([]);
    setIsDemo(false);
    toast('Demo household cleared');
  }, [toast]);

  const resetAll = useCallback(() => {
    store.keys().forEach(k => store.del(k));
    setCabinetState([]);
    setExtrasState({});
    setTakenState({});
    setFamilyState([]);
    setPrescriptionsState([]);
    setAbxCoursesState([]);
    setLocalPrices([]);
    setRecent([]);
    setDrap(null);
    setUserGtin({});
    setInboxState([]);
    setIsDemo(false);
    setAbxQuizBestState(null);
    setSafetyChecksState(Array(8).fill(false));
    setCrowdUserState(null);
    toast(t('set_reset_done'), 'ok');
  }, [t, toast]);

  const exportBackupData = useCallback(() => {
    const data: Record<string, unknown> = {};
    store.keys().forEach(k => {
      data[k] = store.get(k, null);
    });
    return JSON.stringify(
      { app: 'dawai', version: 2, exported: new Date().toISOString(), data },
      null,
      2
    );
  }, []);

  const importBackupData = useCallback((jsonStr: string): boolean => {
    try {
      const obj = JSON.parse(jsonStr);
      if (obj?.app !== 'dawai' || !obj?.data) return false;
      store.keys().forEach(k => store.del(k));
      Object.entries(obj.data).forEach(([k, v]) => store.set(k, v));
      window.location.reload();
      return true;
    } catch {
      return false;
    }
  }, []);

  // Background Service Worker + Foreground Notification Scheduler
  const notifTimersRef = useRef<number[]>([]);
  const scheduleBackgroundNotifs = useCallback(() => {
    if (typeof window === 'undefined') return;
    notifTimersRef.current.forEach(id => clearTimeout(id));
    notifTimersRef.current = [];

    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const todayStr = dkey(todayDate());
    const sched = scheduledOn(todayStr, cabinet, brMap);
    const doneSet = new Set(taken[todayStr] || []);
    const now = Date.now();
    const swPayload: { title: string; body: string; timestamp: number; tag: string; doseKey: string }[] = [];

    sched.forEach(({ it, tm }) => {
      const dk = doseKey(it, tm);
      if (doneSet.has(dk)) return;
      const [h, mi] = tm.split(':').map(Number);
      const at = todayDate();
      at.setHours(h, mi, 0, 0);
      const delay = at.getTime() - now;
      if (delay <= 0 || delay >= 864e5) return;
      const b = brMap[it.brand];
      if (!b) return;
      const title = `Dawai · ${tm}`;
      const body = `${t('r_notif_body')}: ${b.name} ${b.strength} (${whoLabel(it, lang)})`;
      swPayload.push({ title, body, timestamp: at.getTime(), tag: dk, doseKey: dk });
      const tid = window.setTimeout(() => {
        try {
          new Notification(title, { body, icon: '/icon.svg' });
        } catch {}
      }, delay);
      notifTimersRef.current.push(tid);
    });

    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SCHEDULE_REMINDERS',
        items: swPayload,
      });
    }
  }, [brMap, cabinet, lang, t, taken]);

  useEffect(() => {
    if (hydrated) scheduleBackgroundNotifs();
  }, [hydrated, scheduleBackgroundNotifs]);

  const installPwa = useCallback(async () => {
    const ev = installPromptRef.current;
    if (!ev) return;
    await ev.prompt();
    const choice = await ev.userChoice;
    if (choice.outcome === 'accepted') {
      setCanInstallPwa(false);
      installPromptRef.current = null;
      toast('Dawai installed as an app!', 'ok');
    }
  }, [toast]);

  const unreadCount = useMemo(() => inbox.filter(n => !n.read).length, [inbox]);

  return (
    <DawaiContext.Provider
      value={{
        hydrated,
        lang,
        setLang,
        t,
        settings,
        updateSettings,
        molecules,
        molMap,
        brands,
        brMap,
        searchIndex,
        drap,
        applyDrapImport,
        removeDrapImport,
        gtinMap,
        linkGtin,
        recent,
        pushRecent,
        clearRecent,
        localPrices,
        communityPrices,
        allPrices,
        crowdUser,
        setCrowdUser,
        addPriceObservation,
        syncCommunityPrices,
        moderatePrice,
        cabinet,
        setCabinet,
        addCabinetItem,
        removeCabinetItem,
        updateCabinetItem,
        extras,
        toggleExtra,
        family,
        saveFamilyProfile,
        removeFamilyProfile,
        prescriptions,
        savePrescription,
        removePrescription,
        sendPrescriptionToReminders,
        abxCourses,
        addAbxCourse,
        stopAbxCourse,
        removeAbxCourse,
        abxQuizBest,
        setAbxQuizBest,
        taken,
        toggleTaken,
        safetyChecks,
        setSafetyChecks,
        inbox,
        unreadCount,
        markInboxRead,
        clearInbox,
        tourDone,
        dismissTour,
        isDemo,
        loadDemo,
        clearDemo,
        resetAll,
        exportBackupData,
        importBackupData,
        toasts,
        toast,
        scannerOpen,
        setScannerOpen,
        inboxOpen,
        setInboxOpen,
        tourOpen,
        setTourOpen,
        shortcutsOpen,
        setShortcutsOpen,
        addModalBrandId,
        setAddModalBrandId,
        ocrModalOpen,
        setOcrModalOpen,
        ocrDraftRx,
        setOcrDraftRx,
        swActive,
        canInstallPwa,
        installPwa,
        scheduleBackgroundNotifs,
      }}
    >
      {children}
    </DawaiContext.Provider>
  );
}

export function useDawai() {
  const ctx = useContext(DawaiContext);
  if (!ctx) throw new Error('useDawai must be used inside DawaiProvider');
  return ctx;
}
