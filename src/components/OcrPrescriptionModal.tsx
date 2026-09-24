'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, CheckCircle2, FileText, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import {
  parseOcrPrescriptionText,
  SAMPLE_OCR_PRESCRIPTIONS,
  type OcrParseResult,
} from '@/lib/ocrParser';
import { dkey, todayDate } from '@/lib/utils';

export function OcrPrescriptionModal() {
  const {
    ocrModalOpen,
    setOcrModalOpen,
    setOcrDraftRx,
    brands,
    molecules,
    t,
    toast,
  } = useDawai();

  const router = useRouter();
  const [ocrLang, setOcrLang] = useState<'eng' | 'eng+urd'>('eng');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rawText, setRawText] = useState('');
  const [parsed, setParsed] = useState<OcrParseResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (!ocrModalOpen) return null;

  const runParse = (text: string) => {
    setRawText(text);
    const result = parseOcrPrescriptionText(text, brands, molecules);
    setParsed(result);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    setRunning(true);
    setProgress(5);
    setParsed(null);

    try {
      const Tesseract = await import('tesseract.js');
      const { data } = await Tesseract.recognize(file, ocrLang, {
        logger: m => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });
      runParse(data.text || '');
      toast('Prescription text extracted!', 'ok');
    } catch {
      toast('OCR failed — try a clearer photo or paste/edit text below.', 'bad');
    } finally {
      setRunning(false);
      setProgress(100);
    }
  };

  const applyToRxForm = () => {
    if (!parsed || !parsed.items.length) {
      toast('No medicines matched yet — edit the text or pick a sample.', 'bad');
      return;
    }
    setOcrDraftRx({
      who: 'me',
      name: '',
      doctor: parsed.doctor || '',
      date: dkey(todayDate()),
      dx: parsed.dx || '',
      items: parsed.items.map(it => ({
        brand: it.brand,
        dose: it.dose,
        freq: it.freq,
        days: it.days,
        start: it.start,
      })),
    });
    setOcrModalOpen(false);
    toast(`${parsed.items.length} medicines pre-filled in prescription form`, 'ok');
    router.push('/prescriptions?new=1');
  };

  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setOcrModalOpen(false)}>
      <div className="modal-box wide" role="dialog" aria-modal="true">
        <div
          style={{
            padding: '18px 22px 12px',
            borderBottom: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            position: 'sticky',
            top: 0,
            background: '#fff',
            zIndex: 1,
          }}
        >
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Camera size={20} style={{ color: 'var(--mint)' }} /> {t('ocr_title')}
          </h2>
          <button
            className="btn ghost sm"
            style={{ marginLeft: 'auto', padding: 6 }}
            onClick={() => setOcrModalOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 22px 24px' }}>
          <p className="small muted" style={{ margin: '0 0 12px' }}>
            {t('ocr_lead')}
          </p>

          <div className="row" style={{ marginBottom: 12, justifyContent: 'space-between' }}>
            <div className="row">
              <label className="btn" style={{ cursor: 'pointer' }}>
                <Upload size={16} /> {t('ocr_upload')}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  style={{ display: 'none' }}
                  onChange={e => handleFile(e.target.files?.[0])}
                />
              </label>
              <select
                value={ocrLang}
                onChange={e => setOcrLang(e.target.value as 'eng' | 'eng+urd')}
                style={{ width: 'auto', minHeight: 40 }}
                aria-label={t('ocr_lang_mode')}
              >
                <option value="eng">English (fast)</option>
                <option value="eng+urd">English + Urdu (eng+urd)</option>
              </select>
            </div>
            <div className="row">
              {SAMPLE_OCR_PRESCRIPTIONS.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="btn ghost sm"
                  onClick={() => {
                    setPreviewUrl(null);
                    runParse(s.text);
                  }}
                >
                  <Sparkles size={14} /> {t('ocr_sample')} #{idx + 1}
                </button>
              ))}
            </div>
          </div>

          {running && (
            <div className="callout mint" style={{ marginBottom: 12 }}>
              <div className="row">
                <Loader2 size={18} className="animate-spin" style={{ color: 'var(--mint-deep)' }} />
                <b>
                  {t('ocr_running')} ({progress}%)
                </b>
              </div>
              <div className="meter" style={{ marginTop: 8 }}>
                <i className="mint" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {previewUrl && (
            <div style={{ marginBottom: 12 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Prescription preview"
                style={{ maxHeight: 180, borderRadius: 10, border: '1px solid var(--line)' }}
              />
            </div>
          )}

          <div className="two">
            <div>
              <label className="f" style={{ marginTop: 0 }}>
                <FileText size={13} style={{ display: 'inline', marginRight: 4 }} /> {t('ocr_raw')} (editable)
              </label>
              <textarea
                rows={7}
                value={rawText}
                onChange={e => runParse(e.target.value)}
                placeholder="OCR text appears here — or type/paste prescription lines like: Tab Augmentin 625mg BD x 7 days"
                style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: '0.82rem' }}
              />
            </div>

            <div>
              <label className="f" style={{ marginTop: 0 }}>
                {t('ocr_detected')} ({parsed?.items.length || 0})
              </label>
              {!parsed || parsed.items.length === 0 ? (
                <div className="empty" style={{ padding: '24px 14px' }}>
                  Upload a prescription photo or click <b>{t('ocr_sample')}</b> to test fuzzy brand/molecule matching.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 8 }}>
                  {(parsed.doctor || parsed.dx) && (
                    <div className="callout small">
                      {parsed.doctor && (
                        <div>
                          <b>Doctor:</b> {parsed.doctor}
                        </div>
                      )}
                      {parsed.dx && (
                        <div>
                          <b>Dx:</b> {parsed.dx}
                        </div>
                      )}
                    </div>
                  )}
                  {parsed.items.map((it, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: '1px solid var(--line)',
                        borderRadius: 11,
                        padding: '9px 12px',
                        background: 'var(--tint)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <div>
                        <b>
                          {it.brandName} {it.strength}
                        </b>
                        <div className="small muted">
                          {it.dose} unit · {it.freq}×/day · {it.days} days (from &ldquo;{it.matchedText}&rdquo;)
                        </div>
                      </div>
                      <span className="pill mint">{it.confidence}% match</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
            <button className="btn ghost" onClick={() => setOcrModalOpen(false)}>
              {t('cancel')}
            </button>
            <button className="btn" disabled={!parsed?.items.length} onClick={applyToRxForm}>
              <CheckCircle2 size={16} /> {t('ocr_apply')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
