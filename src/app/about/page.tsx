'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Award,
  Bell,
  Box,
  Camera,
  CheckCircle2,
  ClipboardList,
  Database,
  Globe,
  Info,
  Layers,
  MapPin,
  Pill,
  ScanLine,
  Shield,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { INFO_LIST, INTERACTIONS } from '@/lib/domain';

const COMPLETED_EXTENSIONS = [
  {
    title: 'Full DRAP MRP CSV Import with New Molecules',
    fn: 'importDrapMrp(csvText)',
    tag: 'data',
    desc: 'Supports creating brand-new molecules dynamically via molecule_ur, tc, class, uses, uses_ur, counsel & gtin columns with automatic INFO defaults.',
    href: '/settings',
    icon: Database,
  },
  {
    title: 'ZXing-js Barcode Scanner Fallback + Expanded GTINs',
    fn: 'BarcodeScannerModal',
    tag: 'device',
    desc: 'Uses native BarcodeDetector when available and automatically falls back to @zxing/browser camera decoding on Firefox & Safari, plus 34+ Pakistan GTIN-13 codes.',
    href: '/',
    icon: ScanLine,
  },
  {
    title: 'Interactive Pharmacy Locator Map (Leaflet + OpenStreetMap)',
    fn: 'PharmacyMapModal',
    tag: 'maps',
    desc: 'OpenStreetMap pharmacy locator with Geolocation API distance sorting, city jumping across Pakistan, and live price-log popups vs MRP.',
    href: '/molecule/paracetamol',
    icon: MapPin,
  },
  {
    title: 'Crowd-Sourced Price Backend + OTP Auth + MAD Outlier Rejection',
    fn: '/api/prices + detectPriceOutlier()',
    tag: 'backend',
    desc: 'Next.js API routes with 6-digit OTP verification, persistent JSON store, automatic Median Absolute Deviation (MAD) outlier flagging, and a Moderation Queue.',
    href: '/settings',
    icon: ShieldCheck,
  },
  {
    title: 'Prescription OCR (Tesseract.js) + Levenshtein Fuzzy Matching',
    fn: 'OcrPrescriptionModal + parseOcrPrescriptionText()',
    tag: 'ML',
    desc: 'Photograph or upload a prescription (English & Urdu), extract text with Tesseract.js, fuzzy-match tokens against all brands/molecules, and pre-fill the prescription form.',
    href: '/prescriptions',
    icon: Camera,
  },
  {
    title: 'Bioequivalence & Quality Rating per Brand',
    fn: 'getBrandQuality() + qualityRating()',
    tag: 'data',
    desc: 'WHO-PQ, Originator, DRAP-BE & cGMP quality scores rendered in the Molecule table, Quick facts rail, Compare drawer, and BE-only filter.',
    href: '/molecule/metformin',
    icon: Award,
  },
  {
    title: 'Sindhi & Pashto Translations + 4-Way RTL Menu',
    fn: 'src/i18n/index.ts (en/ur/sd/ps)',
    tag: 'i18n',
    desc: 'Full 4-language switcher (English, اردو, سنڌي, پښتو) with automatic RTL document direction and Noto Nastaliq typography.',
    href: '/settings',
    icon: Globe,
  },
  {
    title: 'Installable PWA & Service Worker Background Notifications',
    fn: 'public/sw.js + public/manifest.json',
    tag: 'platform',
    desc: 'Offline app-shell caching, installable PWA manifest, and Service Worker background notification scheduler for daily dose reminders.',
    href: '/reminders',
    icon: Bell,
  },
];

const MODULES = [
  { icon: Pill, name: 'Search & class browse', fns: 'buildSearchIndex · suggestItems · HomePage · ClassPage', keys: 'recent · tour' },
  { icon: Layers, name: 'Molecule & bioequivalence', fns: 'MoleculePage · getBrandQuality · infoOf · streetChart · PharmacyMapModal', keys: 'pricelog' },
  { icon: Users, name: 'Cabinet & family profiles', fns: 'CabinetPage · checkInteractions (37 rules) · profileAlerts', keys: 'cabinet · extras · family' },
  { icon: Box, name: 'Stock & expiry', fns: 'expiryStatus · daysOfStock · isLiquidOld · stockIssues', keys: 'cabinet' },
  { icon: ClipboardList, name: 'Prescriptions & OCR', fns: 'PrescriptionsPage · rxCalc · parseOcrPrescriptionText · Tesseract.js', keys: 'rx' },
  { icon: Shield, name: 'Antibiotic stewardship', fns: 'courseStats · completionStreak · WHO AWaRe · 6-question quiz', keys: 'abx · abxquiz' },
  { icon: Bell, name: 'Reminders & PWA', fns: 'scheduledOn · adherenceOn · adherenceStreak · public/sw.js', keys: 'taken' },
  { icon: ShieldCheck, name: 'Safety & counterfeit', fns: 'SafetyPage · 8-point checklist · DRAP report generator', keys: 'checks' },
  { icon: ScanLine, name: 'Barcode scanner', fns: 'BarcodeDetector · @zxing/browser · GTIN_EXTENDED', keys: 'gtin' },
  { icon: Upload, name: 'DRAP CSV & Crowd API', fns: 'importDrapMrp · /api/prices · /api/auth/otp · MAD outlier detection', keys: 'drap · crowd_user' },
  { icon: Activity, name: 'Inbox & onboarding tour', fns: 'DawaiProvider · InboxModal · TourModal · keyboard shortcuts', keys: 'inbox · settings · lang' },
];

export default function AboutPage() {
  const { molecules, brands, allPrices, t } = useDawai();
  const abxCount = molecules.filter(m => m.abx).length;

  return (
    <div className="two">
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="card">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Info size={20} style={{ color: 'var(--mint)' }} /> {t('ab_title')}
          </h2>

          <h4>{t('ab_problem')}</h4>
          <p className="muted small" style={{ margin: 0 }}>
            Branded medicines in Pakistan often cost 2–10× an interchangeable generic. Patients rarely know the
            molecule behind a brand, which brands are interchangeable, or how to spot a counterfeit, so they keep
            paying for a name. Dawai is a search-first finder that puts the molecule, every brand&apos;s price per unit,
            bioequivalence rating, counselling point and drug information on one page — and then helps a household
            manage what it actually takes.
          </p>

          <h4>{t('ab_how')}</h4>
          <p className="muted small" style={{ margin: 0 }}>
            <b>Price per unit</b> = pack MRP ÷ units in the pack (one tablet, capsule, 5 ml dose, sachet, puff or ml).{' '}
            <b>Savings %</b> = (reference unit price − brand unit price) ÷ reference unit price, computed only between
            brands of the <b>same molecule, strength and form</b>. In the cabinet, <b>monthly cost</b> = unit price ×
            doses per day × 30; a prescription&apos;s <b>cost estimate</b> = ceil(total units ÷ pack size) × pack MRP,
            repeated with the cheapest equivalent.
          </p>

          <h4>{t('ab_inter')}</h4>
          <p className="muted small" style={{ margin: 0 }}>
            Each item contributes its molecule id and pharmacological groups (NSAID, PPI, statin, macrolide,
            fluoroquinolone, sulfonylurea, RAAS blocker, anticoagulant, SSRI, QT-prolonging and more); &ldquo;also
            taking&rdquo; chips add tokens such as iron, antacid or alcohol. {INTERACTIONS.length} rules ship, plus a
            4 g/day paracetamol ceiling check.
          </p>

          <h4>{t('ab_profiles')}</h4>
          <p className="muted small" style={{ margin: 0 }}>
            Family profiles store drug-family allergies, medical conditions, pregnancy/breastfeeding status and age
            bands. Alerts surface while adding a medicine, inside the cabinet, on profile cards and in the inbox.
          </p>

          <h4>{t('ab_disc')}</h4>
          <p className="muted small" style={{ margin: 0 }}>
            Dawai is not medical advice. Never switch brands of narrow-therapeutic-index medicines (levothyroxine,
            warfarin, carbamazepine, valproate) without your doctor and a follow-up test. Always finish antibiotic
            courses.
          </p>

          <h4>{t('ab_data')}</h4>
          <p className="muted small" style={{ margin: 0 }}>
            {molecules.length} molecules ({abxCount} antibacterials with WHO AWaRe categories), {brands.length} brands,{' '}
            {INFO_LIST.length} drug-information sheets and {allPrices.length} street-price observations. Stack: Next.js
            App Router, TypeScript, Tailwind CSS, Route Handlers API, Leaflet, ZXing-js, Tesseract.js, and Service Worker PWA.
          </p>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
            <Layers size={18} style={{ color: 'var(--mint)' }} /> {t('ab_modules')}
          </h3>
          {MODULES.map(({ icon: Icon, name, fns, keys }) => (
            <div
              key={name}
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0,1fr)',
                gap: 10,
                padding: '9px 0',
                borderBottom: '1px solid var(--tint-2)',
              }}
            >
              <Icon size={18} style={{ color: 'var(--mint)', marginTop: 2 }} />
              <div className="small">
                <b>{name}</b>
                <div className="muted">{fns}</div>
                <div>
                  <code>dawai:</code> {keys}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: All 8 Completed Student Extensions */}
      <div>
        <h3 style={{ fontSize: '1.12rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <CheckCircle2 size={20} style={{ color: 'var(--mint)' }} /> {t('ab_done_ext')}
        </h3>
        <div style={{ display: 'grid', gap: 10 }}>
          {COMPLETED_EXTENSIONS.map(({ title, fn, tag, desc, href, icon: Icon }) => (
            <Link key={title} href={href} className="todo" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <div className="row" style={{ gap: 7, marginBottom: 4 }}>
                <Icon size={17} style={{ color: 'var(--mint-deep)' }} />
                <b style={{ fontSize: '0.95rem' }}>{title}</b>
                <span className="tag">{tag}</span>
                <span className="pill mint" style={{ marginLeft: 'auto' }}>
                  <CheckCircle2 size={11} /> Live
                </span>
              </div>
              <div className="small" style={{ marginBottom: 4 }}>
                <code style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 5, padding: '1px 6px' }}>
                  {fn}
                </code>
              </div>
              <div className="small muted">{desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
