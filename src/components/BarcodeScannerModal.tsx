'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Camera, CheckCircle2, Info, Save, ScanLine, Search, X } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';

export function BarcodeScannerModal() {
  const {
    scannerOpen,
    setScannerOpen,
    gtinMap,
    brMap,
    molMap,
    brands,
    linkGtin,
    pushRecent,
    t,
    toast,
  } = useDawai();

  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const [manual, setManual] = useState('');
  const [status, setStatus] = useState<'idle' | 'native' | 'zxing' | 'nocam'>('idle');
  const [camError, setCamError] = useState('');
  const [foundBrandId, setFoundBrandId] = useState<string | null>(null);
  const [unknownCode, setUnknownCode] = useState<string | null>(null);
  const [invalidMsg, setInvalidMsg] = useState('');
  const [linkBrand, setLinkBrand] = useState('');

  const stopCamera = useCallback(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
  }, []);

  const handleCode = useCallback(
    (raw: string) => {
      const digits = String(raw || '').replace(/\D/g, '');
      setInvalidMsg('');
      setFoundBrandId(null);
      setUnknownCode(null);

      if (digits.length < 8 || digits.length > 14) {
        setInvalidMsg(t('sc_invalid'));
        return;
      }

      const brandId = gtinMap[digits];
      if (brandId && brMap[brandId]) {
        const b = brMap[brandId];
        setFoundBrandId(brandId);
        stopCamera();
        setTimeout(() => {
          setScannerOpen(false);
          pushRecent(b.name, b.mol, b.id);
          router.push(`/molecule/${b.mol}?ref=${encodeURIComponent(b.id)}`);
        }, 700);
        return;
      }

      setUnknownCode(digits);
      if (!linkBrand && brands[0]) setLinkBrand(brands[0].id);
    },
    [brMap, brands, gtinMap, linkBrand, pushRecent, router, setScannerOpen, stopCamera, t]
  );

  // Start camera with native BarcodeDetector OR lazy-loaded @zxing/browser fallback
  useEffect(() => {
    if (!scannerOpen) {
      stopCamera();
      setFoundBrandId(null);
      setUnknownCode(null);
      setInvalidMsg('');
      setCamError('');
      return;
    }

    let cancelled = false;

    async function initCamera() {
      if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setStatus('nocam');
        return;
      }

      // 1. Try native BarcodeDetector first
      const hasNative = 'BarcodeDetector' in window;
      if (hasNative) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
          });
          if (cancelled) {
            stream.getTracks().forEach(tr => tr.stop());
            return;
          }
          const video = videoRef.current;
          if (!video) return;
          video.srcObject = stream;
          await video.play();
          setStatus('native');

          // @ts-expect-error BarcodeDetector is experimental in TS lib
          const detector = new window.BarcodeDetector({
            formats: ['ean_13', 'ean_8', 'upc_a', 'qr_code'],
          });
          const timer = window.setInterval(async () => {
            try {
              const codes = await detector.detect(video);
              if (codes?.length && codes[0].rawValue) {
                handleCode(codes[0].rawValue);
              }
            } catch {}
          }, 350);

          cleanupRef.current = () => {
            clearInterval(timer);
            stream.getTracks().forEach(tr => tr.stop());
          };
          return;
        } catch {
          // Fall through to ZXing fallback or show camera unavailable
        }
      }

      // 2. Fallback: lazy-load @zxing/browser (works in Firefox, Safari, Chrome)
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        if (cancelled || !videoRef.current) return;
        const reader = new BrowserMultiFormatReader();
        setStatus('zxing');
        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: 'environment' } },
          videoRef.current,
          (result) => {
            if (result && !cancelled) {
              handleCode(result.getText());
            }
          }
        );
        cleanupRef.current = () => {
          try {
            controls.stop();
          } catch {}
        };
      } catch {
        if (!cancelled) {
          setStatus('nocam');
          setCamError(t('sc_cam_fail'));
        }
      }
    }

    initCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [scannerOpen, handleCode, stopCamera, t]);

  if (!scannerOpen) return null;

  const foundBrand = foundBrandId ? brMap[foundBrandId] : null;
  const sampleCodes = [
    { code: '8964000110015', label: 'Panadol 500 mg' },
    { code: '8964000310013', label: 'Augmentin 625 mg' },
    { code: '8964000410017', label: 'Glucophage 500 mg' },
    { code: '8964000710019', label: 'Risek 20 mg' },
  ];

  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setScannerOpen(false)}>
      <div className="modal-box" role="dialog" aria-modal="true">
        <div
          style={{
            padding: '18px 22px 12px',
            borderBottom: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ScanLine size={20} style={{ color: 'var(--mint)' }} /> {t('sc_title')}
          </h2>
          <button
            className="btn ghost sm"
            style={{ marginLeft: 'auto', padding: 6 }}
            onClick={() => setScannerOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 22px 24px' }}>
          <p className="small muted" style={{ margin: '0 0 12px' }}>
            {t('sc_lead')}
          </p>

          <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#0e2b27', marginBottom: 8 }}>
            <video
              ref={videoRef}
              playsInline
              muted
              style={{
                width: '100%',
                maxHeight: 260,
                display: status === 'nocam' ? 'none' : 'block',
                objectFit: 'cover',
              }}
            />
            {status !== 'nocam' && (
              <div
                style={{
                  position: 'absolute',
                  inset: '18% 12%',
                  border: '2px solid var(--mint)',
                  borderRadius: 12,
                  pointerEvents: 'none',
                  boxShadow: '0 0 0 999px rgba(14,43,39,0.28)',
                }}
              />
            )}
          </div>

          {status === 'native' && (
            <div className="small muted" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Camera size={15} style={{ color: 'var(--mint)' }} /> {t('sc_scanning')} (Native BarcodeDetector)
            </div>
          )}
          {status === 'zxing' && (
            <div className="callout mint small" style={{ marginBottom: 10 }}>
              <Camera size={15} style={{ display: 'inline', marginRight: 6 }} />
              {t('sc_zxing')}
            </div>
          )}
          {status === 'nocam' && (
            <div className="callout small" style={{ marginBottom: 10 }}>
              <Info size={15} style={{ display: 'inline', marginRight: 6 }} />
              {camError || t('sc_unsupported')}
            </div>
          )}

          <label className="f">{t('sc_manual')}</label>
          <div className="row">
            <input
              type="text"
              inputMode="numeric"
              maxLength={14}
              value={manual}
              onChange={e => setManual(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCode(manual)}
              placeholder="8964000110015"
              style={{ flex: 1, minWidth: 160 }}
            />
            <button className="btn" onClick={() => handleCode(manual)}>
              <Search size={16} /> {t('sc_lookup')}
            </button>
          </div>

          <div className="row" style={{ marginTop: 8 }}>
            <span className="small muted">Sample GTINs:</span>
            {sampleCodes.map(s => (
              <button
                key={s.code}
                type="button"
                className="chip"
                style={{ fontSize: '0.76rem', padding: '4px 10px', minHeight: 28 }}
                onClick={() => {
                  setManual(s.code);
                  handleCode(s.code);
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          {invalidMsg && (
            <div className="callout red small" style={{ marginTop: 12 }}>
              <AlertTriangle size={15} style={{ display: 'inline', marginRight: 6 }} />
              {invalidMsg}
            </div>
          )}

          {foundBrand && (
            <div className="callout mint small" style={{ marginTop: 12 }}>
              <CheckCircle2 size={15} style={{ display: 'inline', marginRight: 6 }} />
              <b>{t('sc_found')}:</b> {foundBrand.name} {foundBrand.strength} · {molMap[foundBrand.mol]?.en}
            </div>
          )}

          {unknownCode && (
            <div style={{ marginTop: 12 }}>
              <div className="callout amber small">
                <Info size={15} style={{ display: 'inline', marginRight: 6 }} />
                <b>{unknownCode}</b> — {t('sc_unknown')}
              </div>
              <div className="row" style={{ marginTop: 8 }}>
                <select
                  value={linkBrand}
                  onChange={e => setLinkBrand(e.target.value)}
                  style={{ flex: 1, minWidth: 200 }}
                >
                  {brands.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name} {b.strength} ({t('f_' + b.form)})
                    </option>
                  ))}
                </select>
                <button
                  className="btn sm"
                  onClick={() => {
                    if (!linkBrand) return;
                    linkGtin(unknownCode, linkBrand);
                    toast(`${t('sc_linked')} ${brMap[linkBrand]?.name}`, 'ok');
                    handleCode(unknownCode);
                  }}
                >
                  <Save size={14} /> {t('sc_link')}
                </button>
              </div>
            </div>
          )}

          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn ghost" onClick={() => setScannerOpen(false)}>
              <X size={16} /> {t('close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
