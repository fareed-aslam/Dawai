'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Download,
  Flame,
  Pill,
  Plus,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import {
  adherenceOn,
  adherenceStreak,
  courseActive,
  doseKey,
  scheduledOn,
  whoLabel,
} from '@/lib/domain';
import { daysAgo, dkey, todayDate } from '@/lib/utils';

const TIME_PRESETS = ['08:00', '14:00', '20:00', '22:00'];

export default function RemindersPage() {
  const {
    cabinet,
    updateCabinetItem,
    taken,
    toggleTaken,
    brMap,
    loadDemo,
    lang,
    t,
    toast,
    swActive,
    canInstallPwa,
    installPwa,
    scheduleBackgroundNotifs,
  } = useDawai();

  const [perm, setPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [customTimes, setCustomTimes] = useState<Record<string, string>>({});

  const todayStr = dkey(todayDate());
  const todayList = useMemo(() => scheduledOn(todayStr, cabinet, brMap), [todayStr, cabinet, brMap]);
  const todayTaken = useMemo(() => new Set(taken[todayStr] || []), [taken, todayStr]);
  const dayStreak = useMemo(() => adherenceStreak(cabinet, taken, brMap), [cabinet, taken, brMap]);

  // 7-day SVG chart points
  const chartPts = useMemo(() => {
    const W = 420;
    const H = 130;
    const P = { l: 30, r: 16, t: 18, b: 24 };
    const ih = H - P.t - P.b;
    const days = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i));
    return {
      W,
      H,
      P,
      ih,
      pts: days.map((d, i) => {
        const ds = dkey(d);
        const a = adherenceOn(ds, cabinet, taken, brMap) ?? 0;
        return {
          d,
          a,
          x: P.l + (i * (W - P.l - P.r)) / 6,
          y: H - P.b - a * ih,
          isT: ds === todayStr,
        };
      }),
    };
  }, [brMap, cabinet, taken, todayStr]);

  const enableNotifs = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      toast(t('r_notif_no'), 'bad');
      return;
    }
    const res = await Notification.requestPermission();
    setPerm(res);
    if (res === 'granted') {
      scheduleBackgroundNotifs();
      toast('Background notifications enabled!', 'ok');
    } else if (res === 'denied') {
      toast(t('r_denied'), 'bad');
    }
  };

  const testNotif = () => {
    if (perm !== 'granted') return;
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'TEST_NOTIFICATION',
        title: 'Dawai · Test reminder',
        body: t('r_notif_body') + ' (delivered via Service Worker)',
      });
    } else {
      new Notification('Dawai · Test reminder', { body: t('r_notif_body'), icon: '/icon.svg' });
    }
    toast('Test notification dispatched', 'ok');
  };

  const linePath = chartPts.pts
    .map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div>
      <div className="phead">
        <div>
          <h2>{t('r_title')}</h2>
          <p>{t('r_lead')}</p>
        </div>
        <div className="acts">
          {canInstallPwa && (
            <button type="button" className="btn" onClick={installPwa}>
              <Download size={16} /> {t('pwa_install')}
            </button>
          )}
          {perm === 'granted' ? (
            <button type="button" className="btn ghost" onClick={testNotif}>
              <BellRing size={16} /> {t('r_test')}
            </button>
          ) : perm !== 'unsupported' ? (
            <button type="button" className="btn" onClick={enableNotifs}>
              <Bell size={16} /> {t('r_notif')}
            </button>
          ) : null}
        </div>
      </div>

      {/* PWA & Background Service Worker Status */}
      <div className="callout mint small" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div className="row">
          <Wifi size={16} style={{ color: 'var(--mint-deep)' }} />
          <div>
            <b>{t('pwa_title')}:</b> {swActive ? t('pwa_sw_active') : t('pwa_sw_inactive')}
            {perm === 'granted' ? ` · ${t('r_notif_on')}` : ''}
          </div>
        </div>
        {canInstallPwa && (
          <button type="button" className="btn sm" onClick={installPwa}>
            <Download size={14} /> {t('pwa_install')}
          </button>
        )}
      </div>

      {cabinet.length === 0 ? (
        <div className="empty">
          <Bell size={40} style={{ color: 'var(--mint)', margin: '0 auto 10px' }} />
          <p style={{ margin: '0 0 14px' }}>{t('r_none_cab')}</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn" onClick={loadDemo}>
              <Sparkles size={16} /> {t('c_demo')}
            </button>
            <Link href="/" className="btn ghost">
              <Pill size={16} /> {t('nav_search')}
            </Link>
          </div>
        </div>
      ) : (
        <div className="two">
          {/* Left: Today's Doses */}
          <div className="card">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{t('r_today')}</h3>
              <span className="pill mint">
                {todayList.filter(x => todayTaken.has(doseKey(x.it, x.tm))).length} / {todayList.length}{' '}
                {t('r_taken')}
              </span>
            </div>

            {todayList.length === 0 ? (
              <div className="empty" style={{ padding: 24 }}>
                {t('r_none')}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {todayList.map(({ it, tm }) => {
                  const b = brMap[it.brand];
                  if (!b) return null;
                  const dk = doseKey(it, tm);
                  const done = todayTaken.has(dk);
                  return (
                    <label key={dk} className={`dose ${done ? 'done' : ''}`} style={{ cursor: 'pointer' }}>
                      <span style={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums', width: 54, color: 'var(--mint-ink)' }}>
                        {tm}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div className="nm" style={{ fontWeight: 700 }}>
                          {b.name} {b.strength}
                        </div>
                        <div className="small muted">
                          {whoLabel(it, lang)}
                          {it.until && ` · ${t('r_course')} → ${it.until}`}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleTaken(todayStr, dk)}
                        style={{ width: 22, height: 22, accentColor: 'var(--mint)' }}
                      />
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Streak + 7-Day Chart + Dose Times */}
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="card">
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
                <div className="row">
                  <Flame size={28} style={{ color: 'var(--coral)' }} />
                  <div>
                    <div style={{ fontSize: '2.1rem', fontWeight: 800, lineHeight: 1, color: 'var(--mint-ink)' }}>
                      {dayStreak}
                    </div>
                    <div className="small muted">{t('r_streak')}</div>
                  </div>
                </div>
                <span className="pill">
                  <CheckCircle2 size={13} /> {t('r_week')}
                </span>
              </div>

              <div className="chart">
                <svg viewBox={`0 0 ${chartPts.W} ${chartPts.H}`} role="img" aria-label={t('r_week')} style={{ width: '100%', height: 130, overflow: 'visible' }}>
                  {[0, 0.5, 1].map(g => {
                    const y = chartPts.H - chartPts.P.b - g * chartPts.ih;
                    return (
                      <g key={g}>
                        <line
                          x1={chartPts.P.l}
                          x2={chartPts.W - chartPts.P.r}
                          y1={y}
                          y2={y}
                          stroke="#d9e8e4"
                          strokeDasharray={g ? '3 3' : '0'}
                        />
                        <text x={chartPts.P.l - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#5f7a75">
                          {g * 100}
                        </text>
                      </g>
                    );
                  })}
                  <path
                    d={`${linePath} L${chartPts.pts[6].x.toFixed(1)} ${chartPts.H - chartPts.P.b} L${chartPts.pts[0].x.toFixed(1)} ${chartPts.H - chartPts.P.b}Z`}
                    fill="#0f9d8a"
                    opacity="0.09"
                  />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#0f9d8a"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  {chartPts.pts.map((p, i) => (
                    <g key={i}>
                      <title>
                        {p.d.toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'short' })}:{' '}
                        {Math.round(p.a * 100)}%
                      </title>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={p.isT ? 5.5 : 4}
                        fill={p.isT ? '#0f9d8a' : '#fff'}
                        stroke="#0f9d8a"
                        strokeWidth="2"
                      />
                      {p.isT && p.a > 0 && (
                        <text x={p.x} y={p.y - 11} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0e2b27">
                          {Math.round(p.a * 100)}%
                        </text>
                      )}
                      <text
                        x={p.x}
                        y={chartPts.H - 5}
                        textAnchor="middle"
                        fontSize="11"
                        fill={p.isT ? '#0e2b27' : '#5f7a75'}
                        fontWeight={p.isT ? 800 : 500}
                      >
                        {p.d.toLocaleDateString('en-PK', { weekday: 'short' })}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* Per-medicine Dose Times */}
            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 10 }}>{t('r_times')}</h3>
              <div style={{ display: 'grid', gap: 12 }}>
                {cabinet
                  .filter(it => brMap[it.brand] && courseActive(it))
                  .map(it => {
                    const b = brMap[it.brand];
                    const allT = [...new Set([...TIME_PRESETS, ...(it.times || [])])].sort();
                    const toggleT = (tm: string) => {
                      const cur = it.times || [];
                      const next = cur.includes(tm) ? cur.filter(x => x !== tm) : [...cur, tm].sort();
                      updateCabinetItem(it.id, { times: next });
                    };
                    return (
                      <div key={it.id} style={{ paddingBottom: 10, borderBottom: '1px solid var(--tint-2)' }}>
                        <div style={{ fontWeight: 700, marginBottom: 6 }}>
                          {b.name} {b.strength} <span className="small muted">· {whoLabel(it, lang)}</span>
                        </div>
                        <div className="row">
                          {allT.map(tm => (
                            <button
                              key={tm}
                              type="button"
                              className={`chip ${(it.times || []).includes(tm) ? 'on' : ''}`}
                              style={{ padding: '4px 10px', minHeight: 32, fontSize: '0.8rem' }}
                              onClick={() => toggleT(tm)}
                            >
                              {tm}
                            </button>
                          ))}
                          <input
                            type="time"
                            value={customTimes[it.id] || ''}
                            onChange={e => setCustomTimes(prev => ({ ...prev, [it.id]: e.target.value }))}
                            style={{ width: 118, minHeight: 32, padding: '4px 7px', fontSize: '0.82rem' }}
                          />
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => {
                              const val = customTimes[it.id];
                              if (val && !(it.times || []).includes(val)) {
                                updateCabinetItem(it.id, { times: [...(it.times || []), val].sort() });
                                setCustomTimes(prev => ({ ...prev, [it.id]: '' }));
                              }
                            }}
                          >
                            <Plus size={13} /> {t('r_add_time')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
