'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  ClipboardList,
  Info,
  Keyboard,
  Pill,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { profileAlerts } from '@/lib/domain';
import { rs2, unitLabel, WHO_LIST } from '@/lib/utils';
import type { WhoKey } from '@/types/dawai';

const TIME_PRESETS = ['08:00', '14:00', '20:00', '22:00'];

export function AddCabinetModal() {
  const {
    addModalBrandId,
    setAddModalBrandId,
    brMap,
    molMap,
    family,
    addCabinetItem,
    lang,
    t,
    toast,
  } = useDawai();

  const b = addModalBrandId ? brMap[addModalBrandId] : null;
  const m = b ? molMap[b.mol] : null;

  const [dose, setDose] = useState(1);
  const [who, setWho] = useState<WhoKey>('me');
  const [name, setName] = useState('');
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [customTime, setCustomTime] = useState('');
  const [expiry, setExpiry] = useState('');
  const [qty, setQty] = useState('');

  const alerts = useMemo(() => {
    if (!m) return [];
    const prof = family.find(p => p.who === who);
    return profileAlerts(prof, m.id, molMap, lang);
  }, [family, lang, m, molMap, who]);

  if (!b || !m) return null;

  const toggleTime = (tm: string) => {
    setTimes(prev => (prev.includes(tm) ? prev.filter(x => x !== tm) : [...prev, tm].sort()));
  };

  const addCustom = () => {
    if (customTime && !times.includes(customTime)) {
      setTimes(prev => [...prev, customTime].sort());
      setCustomTime('');
    }
  };

  const handleSave = () => {
    addCabinetItem({
      brand: b.id,
      dose: Math.max(1, Number(dose) || 1),
      who,
      name: who === 'other' ? name.trim() : '',
      times,
      expiry: expiry || undefined,
      qty: qty !== '' ? Math.max(0, Number(qty)) : null,
    });
    toast(t('added'), 'ok');
    setAddModalBrandId(null);
  };

  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setAddModalBrandId(null)}>
      <div className="modal-box" role="dialog" aria-modal="true">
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
            <Pill size={20} style={{ color: 'var(--mint)' }} /> {t('a_title')}
          </h2>
          <button
            className="btn ghost sm"
            style={{ marginLeft: 'auto', padding: 6 }}
            onClick={() => setAddModalBrandId(null)}
            aria-label={t('close')}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 22px 24px' }}>
          <div style={{ marginBottom: 8 }}>
            <b style={{ fontSize: '1.05rem' }}>{b.name}</b> {b.strength} {t('f_' + b.form)} · {b.mfr} ·{' '}
            <b>{rs2(b.unit)}</b> / {unitLabel(b, lang)}
          </div>

          <div className="cols">
            <div>
              <label className="f">
                {t('a_dose')} ({unitLabel(b, lang)})
              </label>
              <input
                type="number"
                min={1}
                max={24}
                value={dose}
                onChange={e => setDose(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="f">{t('a_who')}</label>
              <select value={who} onChange={e => setWho(e.target.value as WhoKey)}>
                {WHO_LIST.map(w => (
                  <option key={w} value={w}>
                    {t('who_' + w)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {who === 'other' && (
            <div>
              <label className="f">{t('a_name')}</label>
              <input type="text" maxLength={30} value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}

          {alerts.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div className="eyebrow" style={{ color: 'var(--red)', marginBottom: 6 }}>
                {t('a_alerts')}
              </div>
              {alerts.map((a, idx) => (
                <div key={idx} className={`callout ${a.sev === 'high' ? 'red' : 'amber'} small`} style={{ marginBottom: 6 }}>
                  <b style={{ textTransform: 'uppercase', marginRight: 6 }}>{t('sev_' + a.sev)}:</b> {a.msg}
                </div>
              ))}
            </div>
          )}

          <label className="f">{t('a_times')}</label>
          <div className="row" style={{ marginBottom: 6 }}>
            {[...new Set([...TIME_PRESETS, ...times])].sort().map(tm => (
              <button
                key={tm}
                type="button"
                className={`chip ${times.includes(tm) ? 'on' : ''}`}
                onClick={() => toggleTime(tm)}
              >
                {tm}
              </button>
            ))}
            <input
              type="time"
              value={customTime}
              onChange={e => setCustomTime(e.target.value)}
              style={{ width: 125, minHeight: 36, padding: '5px 8px' }}
            />
            <button type="button" className="btn ghost sm" onClick={addCustom}>
              <Plus size={14} /> {t('r_add_time')}
            </button>
          </div>

          <div className="cols">
            <div>
              <label className="f">{t('a_expiry')}</label>
              <input type="month" value={expiry} onChange={e => setExpiry(e.target.value)} />
            </div>
            <div>
              <label className="f">{t('a_qty')}</label>
              <input type="number" min={0} value={qty} onChange={e => setQty(e.target.value)} />
            </div>
          </div>

          {m.nti && (
            <div className="callout red small" style={{ marginTop: 12 }}>
              <AlertTriangle size={15} style={{ display: 'inline', marginRight: 6 }} />
              {t('m_nti')}
            </div>
          )}

          <div className="row" style={{ marginTop: 18 }}>
            <button className="btn" onClick={handleSave}>
              <Check size={16} /> {t('save')}
            </button>
            <button className="btn ghost" onClick={() => setAddModalBrandId(null)}>
              {t('cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InboxModal() {
  const { inboxOpen, setInboxOpen, inbox, markInboxRead, clearInbox, t } = useDawai();
  const router = useRouter();
  if (!inboxOpen) return null;

  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setInboxOpen(false)}>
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
            <Bell size={20} style={{ color: 'var(--mint)' }} /> {t('in_title')}
          </h2>
          <button
            className="btn ghost sm"
            style={{ marginLeft: 'auto', padding: 6 }}
            onClick={() => setInboxOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '14px 22px 22px' }}>
          {inbox.length > 0 && (
            <div className="row" style={{ marginBottom: 12, justifyContent: 'flex-end' }}>
              <button className="btn ghost sm" onClick={() => markInboxRead()}>
                <Check size={14} /> {t('in_read_all')}
              </button>
              <button className="btn danger sm" onClick={clearInbox}>
                <Trash2 size={14} /> {t('in_clear')}
              </button>
            </div>
          )}

          {inbox.length === 0 ? (
            <div className="empty">{t('in_none')}</div>
          ) : (
            <div>
              {inbox.map(n => (
                <div
                  key={n.id}
                  onClick={() => {
                    markInboxRead(n.id);
                    setInboxOpen(false);
                    if (n.href) router.push(n.href);
                  }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto minmax(0,1fr)',
                    gap: 12,
                    padding: '12px 6px',
                    borderBottom: '1px solid var(--tint-2)',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      marginTop: 6,
                      background: n.read ? 'var(--line)' : n.type === 'alert' ? 'var(--red)' : 'var(--coral)',
                    }}
                  />
                  <div>
                    <b style={{ display: 'block', color: n.read ? 'var(--muted)' : 'var(--ink)' }}>{n.title}</b>
                    <div className="small muted">{n.body}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--muted)', marginTop: 2 }}>{n.when}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TourModal() {
  const { tourOpen, setTourOpen, dismissTour, t } = useDawai();
  const [step, setStep] = useState(0);
  const router = useRouter();
  if (!tourOpen) return null;

  const steps = [
    { icon: Search, h: t('tour1_h'), p: t('tour1_p'), href: '/' },
    { icon: Pill, h: t('tour2_h'), p: t('tour2_p'), href: '/cabinet' },
    { icon: ClipboardList, h: t('tour3_h'), p: t('tour3_p'), href: '/prescriptions' },
    { icon: Shield, h: t('tour4_h'), p: t('tour4_p'), href: '/prescriptions?tab=abx' },
    { icon: ShieldCheck, h: t('tour5_h'), p: t('tour5_p'), href: '/safety' },
  ];
  const cur = steps[step];
  const Icon = cur.icon;

  const finish = () => {
    dismissTour();
    setTourOpen(false);
    setStep(0);
  };

  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && finish()}>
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
            <Sparkles size={20} style={{ color: 'var(--mint)' }} /> {t('tour_title')}
          </h2>
          <button className="btn ghost sm" style={{ marginLeft: 'auto', padding: 6 }} onClick={finish}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '20px 22px 24px' }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'var(--mint-soft)',
                color: 'var(--mint-deep)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Icon size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 6 }}>{cur.h}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {cur.p}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 7, justifyContent: 'center', margin: '20px 0 18px' }}>
            {steps.map((_, i) => (
              <span
                key={i}
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: i === step ? 'var(--mint)' : 'var(--line)',
                }}
              />
            ))}
          </div>

          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button
              className="btn ghost sm"
              disabled={step === 0}
              onClick={() => setStep(s => Math.max(0, s - 1))}
            >
              {t('tour_back')}
            </button>
            <div className="row">
              <button
                className="btn ghost sm"
                onClick={() => {
                  finish();
                  router.push(cur.href);
                }}
              >
                {t('tour_go')}
              </button>
              {step < steps.length - 1 ? (
                <button className="btn sm" onClick={() => setStep(s => s + 1)}>
                  {t('tour_next')}
                </button>
              ) : (
                <button className="btn sm" onClick={finish}>
                  {t('tour_done')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShortcutsModal() {
  const { shortcutsOpen, setShortcutsOpen, t } = useDawai();
  if (!shortcutsOpen) return null;

  const kb = [
    ['/', t('sh_search')],
    ['?', t('sh_help')],
    ['Esc', t('sh_esc')],
    ['g + …', t('sh_go')],
    ['Alt + L', t('sh_lang')],
  ];

  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setShortcutsOpen(false)}>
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
            <Keyboard size={20} style={{ color: 'var(--mint)' }} /> {t('set_keys')}
          </h2>
          <button
            className="btn ghost sm"
            style={{ marginLeft: 'auto', padding: 6 }}
            onClick={() => setShortcutsOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 22px 22px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {kb.map(([k, desc]) => (
                <tr key={k}>
                  <td style={{ width: 96, padding: '8px 6px', borderBottom: '1px solid var(--tint-2)' }}>
                    <kbd>{k}</kbd>
                  </td>
                  <td style={{ padding: '8px 6px', borderBottom: '1px solid var(--tint-2)' }}>{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small muted" style={{ margin: '12px 0 0' }}>
            {t('sh_go_keys')}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ToastStack() {
  const { toasts } = useDawai();
  if (!toasts.length) return null;
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {toasts.map(item => (
        <div key={item.id} className={`toast-item ${item.type}`}>
          {item.type === 'ok' ? (
            <CheckCircle2 size={17} />
          ) : item.type === 'bad' ? (
            <AlertTriangle size={17} />
          ) : (
            <Info size={17} />
          )}
          <span>{item.msg}</span>
        </div>
      ))}
    </div>
  );
}
