'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import stewardshipSeed from '@/data/seed/stewardshipSafety.json';
import { useDawai } from '@/context/DawaiContext';
import { copyText, dkey, todayDate } from '@/lib/utils';
import { BilingualBlock } from '@/components/BilingualBlock';

const CHECKS = stewardshipSeed.CHECKS as { en: string; ur: string }[];
const TIPS = stewardshipSeed.TIPS as { en: string; ur: string }[];
const ABX_MSG = stewardshipSeed.ABX_MSG as { en: string; ur: string };

export default function SafetyPage() {
  const { safetyChecks, setSafetyChecks, t, toast } = useDawai();

  const [med, setMed] = useState('');
  const [batch, setBatch] = useState('');
  const [pharm, setPharm] = useState('');
  const [city, setCity] = useState('');
  const [concern, setConcern] = useState('');
  const [reportText, setReportText] = useState('');

  const passed = safetyChecks.filter(Boolean).length;
  const verdictTone = passed >= 7 ? 'mint' : passed >= 4 ? 'amber' : 'red';
  const verdictMsg = passed >= 7 ? t('s_v_good') : passed >= 4 ? t('s_v_mid') : t('s_v_bad');

  const toggleCheck = (idx: number) => {
    const next = [...safetyChecks];
    next[idx] = !next[idx];
    setSafetyChecks(next);
  };

  const generateReport = () => {
    const failedChecks = CHECKS.filter((_, i) => !safetyChecks[i]).map(c => '- ' + c.en);
    const txt = [
      'SUSPICIOUS MEDICINE REPORT (DRAP / Provincial Drug Control)',
      `Date: ${dkey(todayDate())}`,
      `Medicine: ${med || '—'}`,
      `Batch / Lot No.: ${batch || '—'}`,
      `Pharmacy: ${pharm || '—'}`,
      `City: ${city || '—'}`,
      `Concern: ${concern || '—'}`,
      `Counterfeit checklist score: ${passed}/${CHECKS.length} passed`,
      failedChecks.length ? `Unconfirmed / failed checks:\n${failedChecks.join('\n')}` : '',
      'Generated via Dawai Generic Medicine Finder.',
    ]
      .filter(Boolean)
      .join('\n');
    setReportText(txt);
  };

  return (
    <div>
      <div className="phead">
        <div>
          <h2>
            <ShieldCheck size={24} style={{ color: 'var(--mint)' }} /> {t('s_title')}
          </h2>
          <p>{t('s_fake_lead')}</p>
        </div>
        <div className="acts">
          <Link href="/cabinet?tab=stock" className="btn ghost sm">
            <Box size={15} /> {t('tab_stock')}
          </Link>
          <Link href="/prescriptions?tab=abx" className="btn ghost sm">
            <Shield size={15} /> {t('tab_abx')}
          </Link>
        </div>
      </div>

      <div className="two">
        {/* Left: 8-point counterfeit checklist */}
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{t('s_fake')}</h3>
            <span className={`pill ${verdictTone}`}>
              {passed} / {CHECKS.length} {t('s_score')}
            </span>
          </div>
          <p className="small muted" style={{ margin: '0 0 12px' }}>
            {t('s_fake_lead')}
          </p>

          <div>
            {CHECKS.map((chk, i) => (
              <label
                key={i}
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                  padding: '10px 0',
                  borderBottom: i === CHECKS.length - 1 ? 0 : '1px solid var(--tint-2)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={!!safetyChecks[i]}
                  onChange={() => toggleCheck(i)}
                  style={{ width: 20, height: 20, accentColor: 'var(--mint)', marginTop: 3, flexShrink: 0 }}
                />
                <BilingualBlock text={chk} className="small" />
              </label>
            ))}
          </div>

          <div className={`callout ${verdictTone}`} style={{ marginTop: 14, fontWeight: 700, display: 'flex', gap: 8, alignItems: 'center' }}>
            {passed >= 7 ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
            <span>{verdictMsg}</span>
          </div>
        </div>

        {/* Right: Report generator + Storage tips + Antibiotics */}
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 10 }}>{t('s_report')}</h3>

            <label className="f" style={{ marginTop: 0 }}>{t('s_med')}</label>
            <input value={med} onChange={e => setMed(e.target.value)} placeholder="e.g. Augmentin 625 mg" />

            <div className="cols">
              <div>
                <label className="f">{t('s_batch')}</label>
                <input value={batch} onChange={e => setBatch(e.target.value)} placeholder="e.g. B24091" />
              </div>
              <div>
                <label className="f">{t('s_city')}</label>
                <input value={city} onChange={e => setCity(e.target.value)} placeholder="Lahore / Karachi…" />
              </div>
            </div>

            <label className="f">{t('s_pharm')}</label>
            <input value={pharm} onChange={e => setPharm(e.target.value)} />

            <label className="f">{t('s_concern')}</label>
            <textarea
              rows={2}
              value={concern}
              onChange={e => setConcern(e.target.value)}
              placeholder="Broken seal, spelling mistake, sticker over expiry date…"
            />

            <div className="row" style={{ marginTop: 12 }}>
              <button type="button" className="btn coral" onClick={generateReport}>
                {t('s_gen')}
              </button>
            </div>

            {reportText && (
              <div style={{ marginTop: 12 }}>
                <div className="out">{reportText}</div>
                <div className="row" style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={async () => {
                      const ok = await copyText(reportText);
                      if (ok) toast(t('s_copied'), 'ok');
                    }}
                  >
                    <Copy size={14} /> {t('s_copy')}
                  </button>
                  <a
                    className="btn ghost sm"
                    href={`https://wa.me/?text=${encodeURIComponent(reportText)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={14} /> {t('s_wa')}
                  </a>
                  <a
                    className="btn ghost sm"
                    href={`mailto:complaints@dra.gov.pk?subject=${encodeURIComponent(
                      'Suspicious Medicine Report'
                    )}&body=${encodeURIComponent(reportText)}`}
                  >
                    <Mail size={14} /> {t('s_mail')}
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 10 }}>{t('s_store')}</h3>
            <ul style={{ paddingLeft: 18, margin: 0, display: 'grid', gap: 9 }}>
              {TIPS.map((tip, i) => (
                <li key={i} className="small">
                  <BilingualBlock text={tip} />
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 8 }}>{t('s_abx')}</h3>
            <BilingualBlock text={ABX_MSG} className="small" />
          </div>
        </div>
      </div>
    </div>
  );
}
