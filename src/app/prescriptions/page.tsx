'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Award,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Flame,
  Plus,
  Printer,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import stewardshipSeed from '@/data/seed/stewardshipSafety.json';
import { useDawai } from '@/context/DawaiContext';
import {
  completionStreak,
  courseStats,
  RX_COLORS,
  rxCalc,
  rxTotals,
  whoLabel,
} from '@/lib/domain';
import { addDays, dkey, rs, todayDate, WHO_LIST } from '@/lib/utils';
import { BilingualBlock } from '@/components/BilingualBlock';
import type { Prescription, RxItem, WhoKey } from '@/types/dawai';

const AWARE_TEXT = stewardshipSeed.AWARE_TEXT as Record<'access' | 'watch' | 'reserve', { en: string; ur: string }>;
const ABX_FACTS = stewardshipSeed.ABX_FACTS as { en: string; ur: string }[];
const ABX_QUIZ = stewardshipSeed.ABX_QUIZ as {
  q: { en: string; ur: string };
  opts: { en: string; ur: string }[];
  a: number;
}[];

function PrescriptionsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab');
  const openNew = searchParams.get('new') === '1';

  const [tab, setTab] = useState<'rx' | 'abx'>(initialTab === 'abx' ? 'abx' : 'rx');
  const {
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
    molecules,
    molMap,
    brands,
    brMap,
    setOcrModalOpen,
    ocrDraftRx,
    setOcrDraftRx,
    loadDemo,
    lang,
    t,
    toast,
  } = useDawai();

  // Rx Form Modal state
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [rxWho, setRxWho] = useState<WhoKey>('me');
  const [rxName, setRxName] = useState('');
  const [rxDoctor, setRxDoctor] = useState('');
  const [rxDate, setRxDate] = useState(dkey(todayDate()));
  const [rxDx, setRxDx] = useState('');
  const [rxItems, setRxItems] = useState<RxItem[]>([]);
  const [brandQuery, setBrandQuery] = useState('');
  const [printRx, setPrintRx] = useState<Prescription | null>(null);

  // Calendar month offset
  const [calMonth, setCalMonth] = useState(() => {
    const d = todayDate();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Antibiotic Course Form Modal state
  const [abxModalOpen, setAbxModalOpen] = useState(false);
  const abxBrands = useMemo(() => brands.filter(b => molMap[b.mol]?.abx), [brands, molMap]);
  const [abxBrand, setAbxBrand] = useState(abxBrands[0]?.id || '');
  const [abxWho, setAbxWho] = useState<WhoKey>('me');
  const [abxName, setAbxName] = useState('');
  const [abxDays, setAbxDays] = useState(7);
  const [abxPerDay, setAbxPerDay] = useState(2);

  // Quiz state
  const [quizAns, setQuizAns] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Hydrate prescription modal if coming from OCR!
  useEffect(() => {
    if (ocrDraftRx) {
      setRxWho((ocrDraftRx.who as WhoKey) || 'me');
      setRxName(ocrDraftRx.name || '');
      setRxDoctor(ocrDraftRx.doctor || '');
      setRxDate(ocrDraftRx.date || dkey(todayDate()));
      setRxDx(ocrDraftRx.dx || '');
      setRxItems(ocrDraftRx.items || []);
      setTab('rx');
      setRxModalOpen(true);
      setOcrDraftRx(null);
    } else if (openNew) {
      setRxModalOpen(true);
    }
  }, [ocrDraftRx, openNew, setOcrDraftRx]);

  const brandHits = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return [];
    return brands
      .filter(
        b =>
          b.name.toLowerCase().includes(q) ||
          molMap[b.mol]?.en.toLowerCase().includes(q) ||
          b.strength.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [brandQuery, brands, molMap]);

  const addLineBrand = (brandId: string) => {
    setRxItems(prev => [
      ...prev,
      { brand: brandId, dose: 1, freq: 2, days: 5, start: dkey(todayDate()) },
    ]);
    setBrandQuery('');
  };

  const handleSaveRx = () => {
    if (!rxItems.length) {
      toast(t('rx_invalid'), 'bad');
      return;
    }
    savePrescription({
      who: rxWho,
      name: rxWho === 'other' ? rxName.trim() : '',
      doctor: rxDoctor.trim(),
      date: rxDate,
      dx: rxDx.trim(),
      items: rxItems,
      sent: false,
    });
    toast(t('rx_saved'), 'ok');
    setRxModalOpen(false);
    setRxItems([]);
    setRxDoctor('');
    setRxDx('');
  };

  // Calendar days computation across all prescriptions
  const calendarDays = useMemo(() => {
    const y = calMonth.getFullYear();
    const m = calMonth.getMonth();
    const firstDow = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayStr = dkey(todayDate());

    const activeRanges: { start: string; end: string; color: string; label: string }[] = [];
    let colorIdx = 0;
    prescriptions.forEach(rx => {
      rx.items.forEach(it => {
        const c = rxCalc(it, brMap, brands);
        if (!c) return;
        activeRanges.push({
          start: it.start,
          end: c.end,
          color: RX_COLORS[colorIdx % RX_COLORS.length],
          label: `${c.b.name} (${whoLabel(rx, lang)})`,
        });
        colorIdx++;
      });
    });

    const cells: { pad?: boolean; day?: number; dateStr?: string; isToday?: boolean; dots?: { color: string; label: string }[] }[] = [];
    for (let i = 0; i < firstDow; i++) cells.push({ pad: true });
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dots = activeRanges.filter(r => ds >= r.start && ds <= r.end);
      cells.push({ day: d, dateStr: ds, isToday: ds === todayStr, dots });
    }
    return cells;
  }, [brands, brMap, calMonth, lang, prescriptions]);

  // Antibiotic KPIs
  const abxStatsList = useMemo(
    () => abxCourses.map(c => ({ c, st: courseStats(c, taken) })),
    [abxCourses, taken]
  );
  const abxCompleted = abxStatsList.filter(x => x.st.status === 'complete').length;
  const abxStreak = useMemo(() => completionStreak(abxCourses, taken), [abxCourses, taken]);
  const abxLeftover = abxStatsList.reduce((s, x) => s + x.st.leftover, 0);
  const activeAbx = abxStatsList.filter(x => x.st.status === 'ongoing' || x.st.status === 'late');
  const pastAbx = abxStatsList.filter(x => x.st.status !== 'ongoing' && x.st.status !== 'late');
  const abxMolecules = useMemo(() => molecules.filter(m => m.abx), [molecules]);

  const draftTotals = useMemo(() => {
    let cost = 0;
    let cheap = 0;
    rxItems.forEach(it => {
      const c = rxCalc(it, brMap, brands);
      if (c) {
        cost += c.cost;
        cheap += c.cheapCost;
      }
    });
    return { cost, cheap, saving: Math.max(0, cost - cheap) };
  }, [brands, brMap, rxItems]);

  return (
    <div>
      <div className="phead">
        <div>
          <h2>{tab === 'rx' ? t('rx_title') : t('ax_title')}</h2>
          <p>{tab === 'rx' ? t('rx_lead') : t('ax_lead')}</p>
        </div>
        <div className="acts">
          <button type="button" className="btn ghost" onClick={() => setOcrModalOpen(true)}>
            <Camera size={16} /> {t('c_ocr')}
          </button>
          {tab === 'rx' ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setRxItems([]);
                setRxModalOpen(true);
              }}
            >
              <Plus size={16} /> {t('rx_new')}
            </button>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (!abxBrand && abxBrands[0]) setAbxBrand(abxBrands[0].id);
                setAbxModalOpen(true);
              }}
            >
              <Plus size={16} /> {t('ax_new')}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button type="button" className={tab === 'rx' ? 'on' : ''} onClick={() => setTab('rx')}>
          <ClipboardList size={16} /> {t('tab_rx')}
          {prescriptions.length > 0 && <span className="cnt">{prescriptions.length}</span>}
        </button>
        <button type="button" className={tab === 'abx' ? 'on' : ''} onClick={() => setTab('abx')}>
          <Shield size={16} /> {t('tab_abx')}
          {activeAbx.length > 0 && <span className="cnt">{activeAbx.length}</span>}
        </button>
      </div>

      {/* TAB 1: PRESCRIPTIONS */}
      {tab === 'rx' && (
        <>
          {prescriptions.length === 0 ? (
            <div className="empty">
              <ClipboardList size={40} style={{ color: 'var(--mint)', margin: '0 auto 10px' }} />
              <p style={{ maxWidth: 480, margin: '0 auto 16px' }}>{t('rx_none')}</p>
              <div className="row" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn" onClick={() => setRxModalOpen(true)}>
                  <Plus size={16} /> {t('rx_new')}
                </button>
                <button type="button" className="btn ghost" onClick={() => setOcrModalOpen(true)}>
                  <Camera size={16} /> {t('ocr_title')}
                </button>
                <button type="button" className="btn ghost" onClick={loadDemo}>
                  <Sparkles size={16} /> {t('c_demo')}
                </button>
              </div>
            </div>
          ) : (
            <div className="two">
              <div>
                {prescriptions.map(rx => {
                  const totals = rxTotals(rx, brMap, brands);
                  return (
                    <div key={rx.id} className="rxcard">
                      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                        <div>
                          <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                            {whoLabel(rx, lang)} {rx.dx && `· ${rx.dx}`}
                          </h3>
                          <div className="small muted">
                            {rx.doctor || '—'} · {rx.date} · {rx.items.length} {t('rx_items_n')}
                          </div>
                        </div>
                        <div className="row">
                          {rx.sent ? (
                            <span className="pill mint">
                              <Check size={12} /> {t('rx_sent')}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn sm"
                              onClick={() => sendPrescriptionToReminders(rx.id)}
                            >
                              <Bell size={14} /> {t('rx_send')}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => setPrintRx(rx)}
                          >
                            <Printer size={14} /> {t('rx_print')}
                          </button>
                          <button
                            type="button"
                            className="btn danger sm"
                            onClick={() => {
                              if (window.confirm(t('rx_delete_q'))) {
                                removePrescription(rx.id);
                                toast(t('rx_removed'));
                              }
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {rx.items.map((it, idx) => {
                        const c = rxCalc(it, brMap, brands);
                        if (!c) return null;
                        return (
                          <div key={idx} className="rxitem">
                            <span
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 3,
                                background: RX_COLORS[idx % RX_COLORS.length],
                              }}
                            />
                            <div>
                              <b>{c.b.name}</b> <span className="small muted">{c.b.strength}</span>
                            </div>
                            <div className="small">
                              {it.dose} × {it.freq}/d · {it.days}d
                            </div>
                            <div className="small muted">
                              {c.packs} pack(s) · <b>{rs(c.cost)}</b>
                            </div>
                            <div className="small muted">
                              {t('rx_ends')} {c.end}
                            </div>
                          </div>
                        );
                      })}

                      <div
                        className="row"
                        style={{
                          marginTop: 10,
                          paddingTop: 10,
                          borderTop: '1px solid var(--tint-2)',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div className="small">
                          {t('rx_cost')}: <b>{rs(totals.cost)}</b>
                        </div>
                        <div className="small">
                          {t('rx_cost_cheap')}: <b style={{ color: 'var(--mint-ink)' }}>{rs(totals.cheapCost)}</b>
                          {totals.saving > 0 && (
                            <span className="pill coral" style={{ marginLeft: 6 }}>
                              −{rs(totals.saving)} {t('rx_saving')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Month Course Calendar */}
              <div className="card">
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Calendar size={18} style={{ color: 'var(--mint)' }} /> {t('rx_cal')}
                  </h3>
                  <div className="row">
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() =>
                        setCalMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))
                      }
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <b className="small">
                      {calMonth.toLocaleDateString('en-PK', { month: 'long', year: 'numeric' })}
                    </b>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() =>
                        setCalMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))
                      }
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="cal">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="dh">
                      {d}
                    </div>
                  ))}
                  {calendarDays.map((cell, idx) =>
                    cell.pad ? (
                      <div key={idx} className="d pad" />
                    ) : (
                      <div key={idx} className={`d ${cell.isToday ? 'today' : ''}`}>
                        <div>{cell.day}</div>
                        <div className="dots">
                          {(cell.dots || []).map((dt, j) => (
                            <i key={j} style={{ background: dt.color }} title={dt.label} />
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* TAB 2: ANTIBIOTIC STEWARDSHIP */}
      {tab === 'abx' && (
        <div>
          <div className="kpis four">
            <div className="kpi">
              <Shield size={22} className="kic" />
              <div className="k">{t('ax_courses')}</div>
              <div className="v">{abxCourses.length}</div>
            </div>
            <div className="kpi">
              <CheckCircle2 size={22} className="kic" />
              <div className="k">{t('ax_completed')}</div>
              <div className="v">{abxCompleted}</div>
            </div>
            <div className="kpi">
              <Flame size={22} className="kic" />
              <div className="k">{t('ax_streak')}</div>
              <div className="v">{abxStreak}</div>
            </div>
            <div className="kpi coral">
              <AlertTriangle size={22} className="kic" />
              <div className="k">{t('ax_leftover')}</div>
              <div className="v">{abxLeftover}</div>
            </div>
          </div>

          <div className="two">
            <div>
              {/* Active courses */}
              <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 6 }}>
                  {t('ax_active')}
                </h3>
                <p className="small muted" style={{ margin: '0 0 12px' }}>
                  {t('ax_tick_hint')}
                </p>

                {activeAbx.length === 0 ? (
                  <div className="empty" style={{ padding: 24 }}>
                    <p style={{ margin: '0 0 10px' }}>{t('ax_none')}</p>
                    <button type="button" className="btn sm" onClick={() => setAbxModalOpen(true)}>
                      <Plus size={14} /> {t('ax_new')}
                    </button>
                  </div>
                ) : (
                  activeAbx.map(({ c, st }) => {
                    const b = brMap[c.brand];
                    if (!b) return null;
                    const m = molMap[b.mol];
                    return (
                      <div key={c.id} className={`course ${st.status === 'late' ? 'late' : ''}`}>
                        <div>
                          <b>{b.name}</b> <span className="small muted">{b.strength} · {whoLabel(c, lang)}</span>
                          {m?.aware && (
                            <span className={`aware ${m.aware}`} style={{ marginLeft: 6 }}>
                              {t('aware_' + m.aware)}
                            </span>
                          )}
                          <div className="small muted">
                            {t('ax_started')} {c.start} · {t('ax_ends')} {st.endStr}
                          </div>
                        </div>
                        <div>
                          <div className="small">
                            <b>
                              {st.taken} / {st.expected}
                            </b>{' '}
                            {t('ax_progress')} ({st.pct}%)
                          </div>
                          <div className="meter">
                            <i
                              className={st.status === 'late' ? 'amber' : 'mint'}
                              style={{ width: `${st.pct}%` }}
                            />
                          </div>
                        </div>
                        <div className="row">
                          <button
                            type="button"
                            className="btn danger sm"
                            onClick={() => {
                              if (window.confirm(t('ax_stop_q'))) {
                                stopAbxCourse(c.id);
                                toast(t('ax_stopped'));
                              }
                            }}
                          >
                            {t('ax_stop')}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}

                {pastAbx.length > 0 && (
                  <>
                    <h4 style={{ marginTop: 18 }}>{t('ax_history')}</h4>
                    {pastAbx.map(({ c, st }) => {
                      const b = brMap[c.brand];
                      if (!b) return null;
                      return (
                        <div
                          key={c.id}
                          className={`course ${st.status === 'complete' ? 'done' : 'bad'}`}
                        >
                          <div>
                            <b>{b.name}</b> <span className="small muted">· {whoLabel(c, lang)}</span>
                            <div className="small muted">
                              {c.start} → {st.endStr}
                            </div>
                          </div>
                          <div className="small">
                            <span
                              className={`pill ${st.status === 'complete' ? 'mint' : 'red'}`}
                            >
                              {t('ax_' + st.status)}
                            </span>{' '}
                            {st.taken}/{st.expected} ({st.pct}%)
                          </div>
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => removeAbxCourse(c.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>

              {/* WHO AWaRe */}
              <div className="card">
                <h3 style={{ fontSize: '1.06rem', fontWeight: 800, marginBottom: 6 }}>
                  {t('ax_aware')}
                </h3>
                <p className="small muted" style={{ margin: '0 0 12px' }}>
                  {t('ax_aware_lead')}
                </p>
                {(['access', 'watch', 'reserve'] as const).map(cat => (
                  <div key={cat} style={{ marginBottom: 10 }}>
                    <span className={`aware ${cat}`}>{t('aware_' + cat)}</span>
                    <BilingualBlock text={AWARE_TEXT[cat]} className="small" />
                  </div>
                ))}

                <h4>{t('ax_list')} ({abxMolecules.length})</h4>
                <div className="chips">
                  {abxMolecules.map(m => (
                    <Link
                      key={m.id}
                      href={`/molecule/${m.id}`}
                      className="chip"
                      style={{ textDecoration: 'none' }}
                    >
                      {m.en}{' '}
                      {m.aware && <span className={`aware ${m.aware}`}>{t('aware_' + m.aware)}</span>}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Facts & Interactive Resistance Quiz */}
            <div>
              <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: '1.06rem', fontWeight: 800, marginBottom: 10 }}>
                  {t('ax_learn')}
                </h3>
                <ul style={{ paddingLeft: 18, margin: 0, display: 'grid', gap: 10 }}>
                  {ABX_FACTS.map((f, idx) => (
                    <li key={idx} className="small">
                      <BilingualBlock text={f} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card">
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                  <h3 style={{ fontSize: '1.06rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Award size={18} style={{ color: 'var(--mint)' }} /> {t('ax_quiz')}
                  </h3>
                  {abxQuizBest != null && (
                    <span className="pill mint">
                      {t('ax_best')}: {abxQuizBest}/{ABX_QUIZ.length}
                    </span>
                  )}
                </div>
                <p className="small muted" style={{ margin: '0 0 12px' }}>
                  {t('ax_quiz_lead')}
                </p>

                {ABX_QUIZ.map((item, qi) => (
                  <div
                    key={qi}
                    style={{
                      border: '1px solid var(--line)',
                      borderRadius: 12,
                      padding: '11px 13px',
                      marginBottom: 10,
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: 7 }}>
                      {qi + 1}. {lang === 'ur' ? item.q.ur : item.q.en}
                    </div>
                    {item.opts.map((opt, oi) => {
                      const picked = quizAns[qi] === oi;
                      const isRight = quizSubmitted && oi === item.a;
                      const isWrong = quizSubmitted && picked && oi !== item.a;
                      return (
                        <label
                          key={oi}
                          style={{
                            display: 'flex',
                            gap: 9,
                            alignItems: 'center',
                            padding: '6px 10px',
                            borderRadius: 9,
                            marginBottom: 5,
                            cursor: 'pointer',
                            border: '1px solid var(--tint-2)',
                            background: isRight
                              ? 'var(--mint-soft)'
                              : isWrong
                              ? 'var(--red-soft)'
                              : 'transparent',
                          }}
                        >
                          <input
                            type="radio"
                            name={`q-${qi}`}
                            checked={picked}
                            disabled={quizSubmitted}
                            onChange={() => setQuizAns(prev => ({ ...prev, [qi]: oi }))}
                            style={{ width: 17, height: 17, accentColor: 'var(--mint)' }}
                          />
                          <span className="small">{lang === 'ur' ? opt.ur : opt.en}</span>
                        </label>
                      );
                    })}
                  </div>
                ))}

                <div className="row">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        const score = ABX_QUIZ.reduce(
                          (s, item, qi) => s + (quizAns[qi] === item.a ? 1 : 0),
                          0
                        );
                        setAbxQuizBest(score);
                        setQuizSubmitted(true);
                        toast(`${t('ax_score')}: ${score}/${ABX_QUIZ.length}`, 'ok');
                      }}
                    >
                      <Check size={16} /> {t('ax_submit')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => {
                        setQuizAns({});
                        setQuizSubmitted(false);
                      }}
                    >
                      {t('ax_retake')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Prescription Digitiser Modal */}
      {rxModalOpen && (
        <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setRxModalOpen(false)}>
          <div className="modal-box wide" role="dialog" aria-modal="true">
            <div
              style={{
                padding: '16px 22px 12px',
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
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{t('rx_new')}</h2>
              <button
                className="btn ghost sm"
                style={{ marginLeft: 'auto', padding: 6 }}
                onClick={() => setRxModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '16px 22px 24px' }}>
              <div className="cols">
                <div>
                  <label className="f">{t('rx_for')}</label>
                  <select value={rxWho} onChange={e => setRxWho(e.target.value as WhoKey)}>
                    {WHO_LIST.map(w => (
                      <option key={w} value={w}>
                        {t('who_' + w)}
                      </option>
                    ))}
                  </select>
                </div>
                {rxWho === 'other' && (
                  <div>
                    <label className="f">{t('a_name')}</label>
                    <input value={rxName} onChange={e => setRxName(e.target.value)} />
                  </div>
                )}
                <div>
                  <label className="f">{t('rx_doctor')}</label>
                  <input value={rxDoctor} onChange={e => setRxDoctor(e.target.value)} placeholder="Dr. …" />
                </div>
                <div>
                  <label className="f">{t('rx_date')}</label>
                  <input type="date" value={rxDate} onChange={e => setRxDate(e.target.value)} />
                </div>
              </div>

              <label className="f">{t('rx_dx')}</label>
              <input value={rxDx} onChange={e => setRxDx(e.target.value)} placeholder="e.g. Throat infection, fever…" />

              <label className="f">{t('rx_add_item')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="search"
                  value={brandQuery}
                  onChange={e => setBrandQuery(e.target.value)}
                  placeholder={t('rx_find')}
                />
                {brandHits.length > 0 && (
                  <div className="suggest" style={{ top: '100%', marginTop: 4 }}>
                    {brandHits.map(b => (
                      <button
                        key={b.id}
                        type="button"
                        className="it"
                        onClick={() => addLineBrand(b.id)}
                      >
                        <span className="k brand">brand</span>
                        <div>
                          <b>
                            {b.name} {b.strength}
                          </b>
                          <span className="small muted" style={{ display: 'block' }}>
                            {molMap[b.mol]?.en} · {b.packLabel} · {rs(b.mrp)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {rxItems.length > 0 && (
                <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
                  {rxItems.map((it, idx) => {
                    const c = rxCalc(it, brMap, brands);
                    if (!c) return null;
                    return (
                      <div
                        key={idx}
                        style={{
                          border: '1px solid var(--line)',
                          borderRadius: 12,
                          padding: '10px 12px',
                          background: 'var(--tint)',
                        }}
                      >
                        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                          <b>
                            {c.b.name} {c.b.strength} ({c.b.packLabel})
                          </b>
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => setRxItems(prev => prev.filter((_, j) => j !== idx))}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="cols3">
                          <div>
                            <label className="f" style={{ marginTop: 0 }}>{t('rx_dose')}</label>
                            <input
                              type="number"
                              min={1}
                              value={it.dose}
                              onChange={e =>
                                setRxItems(prev =>
                                  prev.map((x, j) =>
                                    j === idx ? { ...x, dose: Math.max(1, Number(e.target.value)) } : x
                                  )
                                )
                              }
                            />
                          </div>
                          <div>
                            <label className="f" style={{ marginTop: 0 }}>{t('rx_freq')}</label>
                            <select
                              value={it.freq}
                              onChange={e =>
                                setRxItems(prev =>
                                  prev.map((x, j) =>
                                    j === idx ? { ...x, freq: Number(e.target.value) } : x
                                  )
                                )
                              }
                            >
                              {[1, 2, 3, 4].map(f => (
                                <option key={f} value={f}>
                                  {t('freq_' + f)} ({f}×)
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="f" style={{ marginTop: 0 }}>{t('rx_days')}</label>
                            <input
                              type="number"
                              min={1}
                              max={180}
                              value={it.days}
                              onChange={e =>
                                setRxItems(prev =>
                                  prev.map((x, j) =>
                                    j === idx ? { ...x, days: Math.max(1, Number(e.target.value)) } : x
                                  )
                                )
                              }
                            />
                          </div>
                        </div>
                        <div className="small muted" style={{ marginTop: 6 }}>
                          {t('rx_total')}: <b>{c.totalUnits}</b> · {t('rx_packs')}: <b>{c.packs}</b> ·{' '}
                          {rs(c.cost)} (cheapest {c.cheap.name}: <b>{rs(c.cheapCost)}</b>)
                        </div>
                      </div>
                    );
                  })}

                  <div className="callout mint small">
                    {t('rx_cost')}: <b>{rs(draftTotals.cost)}</b> · {t('rx_cost_cheap')}:{' '}
                    <b>{rs(draftTotals.cheap)}</b>
                    {draftTotals.saving > 0 && ` (save ${rs(draftTotals.saving)})`}
                  </div>
                </div>
              )}

              <div className="row" style={{ marginTop: 18 }}>
                <button type="button" className="btn" onClick={handleSaveRx}>
                  <Check size={16} /> {t('save')}
                </button>
                <button type="button" className="btn ghost" onClick={() => setRxModalOpen(false)}>
                  {t('cancel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Prescription Sheet Modal */}
      {printRx && (
        <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setPrintRx(null)}>
          <div className="modal-box" role="dialog" aria-modal="true">
            <div
              className="noprint"
              style={{
                padding: '16px 22px 12px',
                borderBottom: '1px solid var(--line)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{t('rx_sheet')}</h2>
              <button
                className="btn ghost sm"
                style={{ marginLeft: 'auto', padding: 6 }}
                onClick={() => setPrintRx(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '18px 22px 24px' }}>
              <div className="pcard">
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
                  <div>
                    <div className="eyebrow">Dawai · {t('rx_sheet')}</div>
                    <h2 style={{ fontSize: '1.35rem', marginTop: 2 }}>{whoLabel(printRx, lang)}</h2>
                    <div className="small muted">{printRx.dx || '—'}</div>
                  </div>
                  <div className="small muted" style={{ textAlign: 'right' }}>
                    {printRx.doctor || '—'}
                    <br />
                    {printRx.date}
                  </div>
                </div>
                <table style={{ marginTop: 12 }}>
                  <thead>
                    <tr>
                      <th>{t('col_brand')}</th>
                      <th>{t('rx_instr')}</th>
                      <th>{t('rx_course')}</th>
                      <th>{t('rx_packs')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printRx.items.map((it, i) => {
                      const c = rxCalc(it, brMap, brands);
                      if (!c) return null;
                      return (
                        <tr key={i}>
                          <td>
                            <b>{c.b.name}</b> {c.b.strength}
                            <div className="small muted">{molMap[c.b.mol]?.en}</div>
                          </td>
                          <td>
                            {it.dose} × {it.freq}/day
                          </td>
                          <td>
                            {it.days}d ({it.start} → {c.end})
                          </td>
                          <td>
                            {c.packs} ({rs(c.cost)})
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 14, borderTop: '1px dashed var(--line)', paddingTop: 8 }}>
                  {t('rx_sheet_foot')}
                </div>
              </div>
              <div className="row noprint" style={{ marginTop: 14 }}>
                <button type="button" className="btn" onClick={() => window.print()}>
                  <Printer size={16} /> {t('print')}
                </button>
                <button type="button" className="btn ghost" onClick={() => setPrintRx(null)}>
                  {t('close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Start Antibiotic Course Modal */}
      {abxModalOpen && (
        <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setAbxModalOpen(false)}>
          <div className="modal-box" role="dialog" aria-modal="true">
            <div
              style={{
                padding: '16px 22px 12px',
                borderBottom: '1px solid var(--line)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>{t('ax_new')}</h2>
              <button
                className="btn ghost sm"
                style={{ marginLeft: 'auto', padding: 6 }}
                onClick={() => setAbxModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '16px 22px 24px' }}>
              <label className="f">{t('ax_brand')}</label>
              <select value={abxBrand} onChange={e => setAbxBrand(e.target.value)}>
                {abxBrands.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} {b.strength} · {molMap[b.mol]?.en}
                  </option>
                ))}
              </select>

              <div className="cols">
                <div>
                  <label className="f">{t('ax_who')}</label>
                  <select value={abxWho} onChange={e => setAbxWho(e.target.value as WhoKey)}>
                    {WHO_LIST.map(w => (
                      <option key={w} value={w}>
                        {t('who_' + w)}
                      </option>
                    ))}
                  </select>
                </div>
                {abxWho === 'other' && (
                  <div>
                    <label className="f">{t('a_name')}</label>
                    <input value={abxName} onChange={e => setAbxName(e.target.value)} />
                  </div>
                )}
              </div>

              <div className="cols">
                <div>
                  <label className="f">{t('ax_days_lbl')}</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={abxDays}
                    onChange={e => setAbxDays(Math.max(1, Number(e.target.value)))}
                  />
                </div>
                <div>
                  <label className="f">{t('ax_perday_lbl')}</label>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={abxPerDay}
                    onChange={e => setAbxPerDay(Math.min(4, Math.max(1, Number(e.target.value))))}
                  />
                </div>
              </div>

              <div className="row" style={{ marginTop: 18 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    if (!abxBrand) return;
                    addAbxCourse({
                      brand: abxBrand,
                      who: abxWho,
                      name: abxWho === 'other' ? abxName.trim() : '',
                      days: abxDays,
                      perDay: abxPerDay,
                    });
                    toast(t('ax_started_ok'), 'ok');
                    setAbxModalOpen(false);
                  }}
                >
                  <Check size={16} /> {t('save')}
                </button>
                <button type="button" className="btn ghost" onClick={() => setAbxModalOpen(false)}>
                  {t('cancel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PrescriptionsPage() {
  return (
    <Suspense fallback={<div className="empty">Loading prescriptions…</div>}>
      <PrescriptionsContent />
    </Suspense>
  );
}
