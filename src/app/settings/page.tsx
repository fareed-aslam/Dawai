'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Database,
  Download,
  Keyboard,
  LogOut,
  Play,
  RefreshCw,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Wifi,
  XCircle,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { LANGS } from '@/i18n';
import { buildSampleCsv, importDrapMrp, type CsvImportResult } from '@/lib/csvImport';
import { dkey, downloadFile, rs, store, todayDate } from '@/lib/utils';

export default function SettingsPage() {
  const {
    lang,
    setLang,
    t,
    settings,
    updateSettings,
    molecules,
    brands,
    brMap,
    drap,
    applyDrapImport,
    removeDrapImport,
    isDemo,
    loadDemo,
    clearDemo,
    resetAll,
    exportBackupData,
    importBackupData,
    setTourOpen,
    setShortcutsOpen,
    toast,
    allPrices,
    crowdUser,
    setCrowdUser,
    syncCommunityPrices,
    moderatePrice,
    swActive,
    canInstallPwa,
    installPwa,
  } = useDawai();

  // CSV Importer state
  const [csvText, setCsvText] = useState('');
  const [csvPreview, setCsvPreview] = useState<CsvImportResult | null>(null);

  // Crowd-sourced OTP Auth state
  const [authId, setAuthId] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const pendingPrices = useMemo(
    () => allPrices.filter(p => p.status === 'pending'),
    [allPrices]
  );

  const storageKb = (store.bytes() / 1024).toFixed(1);

  const handlePreviewCsv = () => {
    if (!csvText.trim()) {
      toast(t('set_csv_none'), 'bad');
      return;
    }
    const res = importDrapMrp(csvText, molecules, brands, lang);
    setCsvPreview(res);
  };

  const handleApplyCsv = () => {
    if (!csvPreview || (!csvPreview.ok.length && !csvPreview.newMolecules.length)) return;
    applyDrapImport(csvPreview.ok, csvPreview.newMolecules, csvPreview.gtin);
    toast(
      `${t('set_csv_applied')} (+${csvPreview.ok.length} brands${
        csvPreview.newMolecules.length ? `, +${csvPreview.newMolecules.length} new molecules` : ''
      })`,
      'ok'
    );
    setCsvPreview(null);
    setCsvText('');
  };

  const handleCsvFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      setCsvText(txt);
      setCsvPreview(importDrapMrp(txt, molecules, brands, lang));
    };
    reader.readAsText(file);
  };

  const handleBackupImport = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importBackupData(String(reader.result || ''));
      if (ok) toast(t('set_import_ok'), 'ok');
      else toast(t('set_import_bad'), 'bad');
    };
    reader.readAsText(file);
  };

  const sendOtp = async () => {
    if (authId.trim().length < 5) {
      toast('Enter a valid phone number or email', 'bad');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: authId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Failed to send OTP', 'bad');
        return;
      }
      setOtpSent(true);
      setDemoOtpHint(data.demoOtp || '');
      toast(`OTP sent! Demo code: ${data.demoOtp}`, 'ok');
    } finally {
      setAuthBusy(false);
    }
  };

  const verifyOtp = async () => {
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: authId.trim(), otp: otpInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Invalid OTP', 'bad');
        return;
      }
      setCrowdUser(data.user);
      setOtpSent(false);
      setOtpInput('');
      setDemoOtpHint('');
      toast('Verified & signed in!', 'ok');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div>
      <div className="phead">
        <div>
          <h2>
            <SettingsIcon size={24} style={{ color: 'var(--mint)' }} /> {t('set_title')}
          </h2>
          <p>
            {t('set_storage')}: <b>{storageKb} KB</b> · {molecules.length} {t('cls_molecules')} · {brands.length}{' '}
            {t('m_brands')}
          </p>
        </div>
      </div>

      <div className="two">
        {/* Left: Preferences + Data Management + PWA */}
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card">
            {/* 4-Way Language Menu (EN, UR, SD, PS) */}
            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_lang')}</b>
                <div className="small muted">{t('set_lang_s')}</div>
              </div>
              <div className="seg">
                {LANGS.map(l => (
                  <button
                    key={l.code}
                    type="button"
                    className={lang === l.code ? 'on' : ''}
                    onClick={() => setLang(l.code)}
                  >
                    {l.native}
                  </button>
                ))}
              </div>
            </div>

            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_text')}</b>
              </div>
              <div className="seg">
                <button
                  type="button"
                  className={settings.text === 'normal' ? 'on' : ''}
                  onClick={() => updateSettings({ text: 'normal' })}
                >
                  {t('set_text_n')}
                </button>
                <button
                  type="button"
                  className={settings.text === 'large' ? 'on' : ''}
                  onClick={() => updateSettings({ text: 'large' })}
                >
                  {t('set_text_l')}
                </button>
              </div>
            </div>

            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_motion')}</b>
                <div className="small muted">{t('set_motion_s')}</div>
              </div>
              <div className="seg">
                <button
                  type="button"
                  className={settings.motion === 'auto' ? 'on' : ''}
                  onClick={() => updateSettings({ motion: 'auto' })}
                >
                  {t('set_motion_a')}
                </button>
                <button
                  type="button"
                  className={settings.motion === 'reduce' ? 'on' : ''}
                  onClick={() => updateSettings({ motion: 'reduce' })}
                >
                  {t('set_motion_r')}
                </button>
              </div>
            </div>

            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_demo')}</b>
                <div className="small muted">{t('set_demo_s')}</div>
              </div>
              <div className="row">
                <button type="button" className="btn sm" onClick={loadDemo}>
                  <Sparkles size={14} /> {t('set_demo_load')}
                </button>
                {isDemo && (
                  <button type="button" className="btn ghost sm" onClick={clearDemo}>
                    {t('set_demo_clear')}
                  </button>
                )}
              </div>
            </div>

            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_export')}</b>
                <div className="small muted">{t('set_export_s')}</div>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  downloadFile(`dawai-backup-${dkey(todayDate())}.json`, exportBackupData());
                  toast(t('set_exported'), 'ok');
                }}
              >
                <Download size={14} /> {t('set_export_b')}
              </button>
            </div>

            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_import')}</b>
                <div className="small muted">{t('set_import_s')}</div>
              </div>
              <label className="btn ghost sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> {t('set_import')}
                <input
                  type="file"
                  accept="application/json"
                  style={{ display: 'none' }}
                  onChange={e => handleBackupImport(e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_tour')} &amp; {t('set_keys')}</b>
                <div className="small muted">{t('set_tour_s')}</div>
              </div>
              <div className="row">
                <button type="button" className="btn ghost sm" onClick={() => setTourOpen(true)}>
                  <Play size={14} /> {t('set_replay')}
                </button>
                <button type="button" className="btn ghost sm" onClick={() => setShortcutsOpen(true)}>
                  <Keyboard size={14} /> {t('set_keys')}
                </button>
              </div>
            </div>

            <div className="setrow">
              <div style={{ flex: 1, minWidth: 200 }}>
                <b>{t('set_reset')}</b>
                <div className="small muted">{t('set_reset_s')}</div>
              </div>
              <button
                type="button"
                className="btn danger sm"
                onClick={() => {
                  if (window.confirm(t('set_reset_q'))) resetAll();
                }}
              >
                <Trash2 size={14} /> {t('set_reset')}
              </button>
            </div>
          </div>

          {/* PWA & Service Worker Card */}
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
              <Wifi size={18} style={{ color: 'var(--mint)' }} /> {t('pwa_title')}
            </h3>
            <p className="small muted" style={{ margin: '0 0 10px' }}>
              {t('pwa_lead')}
            </p>
            <div className="row">
              <span className={`pill ${swActive ? 'mint' : 'amber'}`}>
                <CheckCircle2 size={13} /> {swActive ? t('pwa_sw_active') : t('pwa_sw_inactive')}
              </span>
              {canInstallPwa && (
                <button type="button" className="btn sm" onClick={installPwa}>
                  <Download size={14} /> {t('pwa_install')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Enhanced DRAP CSV Importer + Crowd-Sourced Price Backend & Moderation */}
        <div style={{ display: 'grid', gap: 16 }}>
          {/* DRAP CSV Import (with New Molecules!) */}
          <div className="card">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Database size={18} style={{ color: 'var(--mint)' }} /> {t('set_drap')}
              </h3>
              {drap && drap.rows?.length > 0 && (
                <span className="pill blue">
                  {drap.rows.length} {t('set_imported')}
                  {drap.molecules?.length ? ` · +${drap.molecules.length} ${t('csv_new_mols')}` : ''}
                </span>
              )}
            </div>
            <p className="small muted" style={{ margin: '0 0 8px' }}>
              {t('set_drap_s')}
            </p>
            <div className="callout mint small" style={{ marginBottom: 10 }}>
              {t('csv_new_mol_note')}
            </div>

            <textarea
              rows={5}
              value={csvText}
              onChange={e => setCsvText(e.target.value)}
              placeholder={t('set_csv_ph')}
              style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: '0.78rem' }}
            />

            <div className="row" style={{ marginTop: 10 }}>
              <label className="btn ghost sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> {t('set_csv_file')}
                <input
                  type="file"
                  accept=".csv,text/csv"
                  style={{ display: 'none' }}
                  onChange={e => handleCsvFile(e.target.files?.[0])}
                />
              </label>
              <button type="button" className="btn sm" onClick={handlePreviewCsv}>
                {t('set_csv_preview')}
              </button>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  const sample = buildSampleCsv();
                  setCsvText(sample);
                  setCsvPreview(importDrapMrp(sample, molecules, brands, lang));
                  downloadFile('dawai-drap-sample.csv', sample, 'text/csv');
                }}
              >
                <Download size={14} /> {t('set_csv_sample')}
              </button>
              {drap && drap.rows?.length > 0 && (
                <button
                  type="button"
                  className="btn danger sm"
                  onClick={() => {
                    removeDrapImport();
                    toast(t('set_csv_removed'));
                  }}
                >
                  <Trash2 size={14} /> {t('set_csv_remove')}
                </button>
              )}
            </div>

            {csvPreview && (
              <div style={{ marginTop: 12 }}>
                <div className="row" style={{ marginBottom: 8 }}>
                  <span className="pill mint">
                    {csvPreview.ok.length} {t('set_csv_ok')}
                  </span>
                  {csvPreview.newMolecules.length > 0 && (
                    <span className="pill violet">
                      +{csvPreview.newMolecules.length} {t('csv_new_mols')} (
                      {csvPreview.newMolecules.map(m => m.en).join(', ')})
                    </span>
                  )}
                  {csvPreview.bad.length > 0 && (
                    <span className="pill red">
                      {csvPreview.bad.length} {t('set_csv_bad')}
                    </span>
                  )}
                </div>

                {csvPreview.bad.length > 0 && (
                  <div className="callout red small" style={{ marginBottom: 8 }}>
                    {csvPreview.bad.slice(0, 5).map((b, idx) => (
                      <div key={idx}>
                        {t('set_csv_row')} {b.row}: {b.reason}
                      </div>
                    ))}
                  </div>
                )}

                {csvPreview.ok.length > 0 && (
                  <button type="button" className="btn" onClick={handleApplyCsv}>
                    <Check size={16} /> {t('set_csv_apply')}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Crowd-Sourced Price Backend: OTP Login + MAD Moderation Queue */}
          <div className="card">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                <ShieldCheck size={18} style={{ color: 'var(--mint)' }} /> {t('crowd_title')}
              </h3>
              <button
                type="button"
                className="btn ghost sm"
                onClick={async () => {
                  await syncCommunityPrices();
                  toast('Synced community prices from API', 'ok');
                }}
              >
                <RefreshCw size={14} /> {t('crowd_sync_btn')}
              </button>
            </div>
            <p className="small muted" style={{ margin: '0 0 12px' }}>
              {t('crowd_lead')}
            </p>

            {crowdUser ? (
              <div className="callout mint small" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <div className="row">
                  <UserCheck size={16} />
                  <span>
                    {t('crowd_signed_in')} <b>{crowdUser.identifier}</b> ({crowdUser.role})
                  </span>
                </div>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => {
                    setCrowdUser(null);
                    toast('Signed out');
                  }}
                >
                  <LogOut size={14} /> {t('crowd_signout')}
                </button>
              </div>
            ) : (
              <div>
                <div className="row">
                  <input
                    type="text"
                    value={authId}
                    onChange={e => setAuthId(e.target.value)}
                    placeholder={t('crowd_id_ph')}
                    style={{ flex: 1, minWidth: 180 }}
                  />
                  <button type="button" className="btn sm" disabled={authBusy} onClick={sendOtp}>
                    {t('crowd_send_otp')}
                  </button>
                </div>
                {otpSent && (
                  <div style={{ marginTop: 10 }}>
                    {demoOtpHint && (
                      <div className="callout amber small" style={{ marginBottom: 8 }}>
                        Local demo OTP code: <b>{demoOtpHint}</b>
                      </div>
                    )}
                    <div className="row">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpInput}
                        onChange={e => setOtpInput(e.target.value)}
                        placeholder="6-digit OTP"
                        style={{ width: 150 }}
                      />
                      <button type="button" className="btn coral sm" disabled={authBusy} onClick={verifyOtp}>
                        <Check size={14} /> {t('crowd_verify')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Moderation Queue */}
            <h4 style={{ marginTop: 16 }}>
              {t('crowd_mod_queue')} ({pendingPrices.length})
            </h4>
            {pendingPrices.length === 0 ? (
              <div className="small muted">
                No MAD-flagged outlier prices awaiting review. Submit an extreme price (e.g. Rs 5000 for Panadol) on any molecule page to test MAD detection!
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {pendingPrices.map(obs => {
                  const b = brMap[obs.brand];
                  return (
                    <div
                      key={obs.id}
                      style={{
                        border: '1px solid #f0dca6',
                        background: '#fffcf3',
                        borderRadius: 11,
                        padding: '10px 12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div className="small">
                        <b>{b?.name || obs.brand}</b> · <b style={{ color: 'var(--coral-deep)' }}>{rs(obs.price)}</b>{' '}
                        {b && <span className="muted">(MRP {rs(b.mrp)})</span>}
                        <div className="muted">
                          {obs.pharmacy}, {obs.city} · MAD Z={obs.madZ ?? '—'}
                        </div>
                      </div>
                      <div className="row">
                        <button
                          type="button"
                          className="btn sm"
                          onClick={async () => {
                            await moderatePrice(obs.id, 'approved');
                            toast('Observation approved', 'ok');
                          }}
                        >
                          <Check size={13} /> {t('crowd_approve')}
                        </button>
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={async () => {
                            await moderatePrice(obs.id, 'rejected');
                            toast('Observation rejected');
                          }}
                        >
                          <XCircle size={13} /> {t('crowd_reject')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
