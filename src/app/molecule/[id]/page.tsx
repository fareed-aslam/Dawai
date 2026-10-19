'use client';

import React, { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  Baby,
  BarChart3,
  BookOpen,
  Box,
  ChevronDown,
  Clock,
  Coins,
  Columns2,
  FileText,
  Flag,
  Heart,
  MapPin,
  Plus,
  Printer,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { getBrandQuality, qualityRating } from '@/data/qualityData';
import { infoOf } from '@/lib/domain';
import { computeSeenStats } from '@/lib/madOutliers';
import { localizedName } from '@/i18n';
import { rs, rs2, sameSF, savePct, unitLabel } from '@/lib/utils';
import { BilingualBlock } from '@/components/BilingualBlock';
import { TcIcon } from '@/components/TcIcon';
import { PharmacyMapModal } from '@/components/PharmacyMapModal';
import type { Brand } from '@/types/dawai';

function defaultRef(rows: Brand[]): string {
  const orig =
    rows.find(b => b.orig && (b.form === 'tablet' || b.form === 'capsule')) ||
    rows.find(b => b.orig);
  return (orig || [...rows].sort((a, b) => b.unit - a.unit)[0])?.id || '';
}

export default function MoleculePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const initialRef = searchParams.get('ref');

  const {
    molMap,
    brands,
    brMap,
    allPrices,
    addPriceObservation,
    setAddModalBrandId,
    lang,
    t,
    toast,
  } = useDawai();

  const m = molMap[id];
  const all = useMemo(() => brands.filter(b => b.mol === id), [brands, id]);

  const strengths = useMemo(() => [...new Set(all.map(b => b.strength))], [all]);
  const forms = useMemo(() => [...new Set(all.map(b => b.form))], [all]);

  const [strengthFilter, setStrengthFilter] = useState<string>('all');
  const [formFilter, setFormFilter] = useState<string>('all');
  const [beOnly, setBeOnly] = useState<boolean>(false);
  const [refId, setRefId] = useState<string>(() =>
    initialRef && brMap[initialRef]?.mol === id ? initialRef : defaultRef(all)
  );
  const [cmpIds, setCmpIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  // Street price chart selection & form
  const [spBrandId, setSpBrandId] = useState<string>('');
  const [logBrand, setLogBrand] = useState<string>('');
  const [logPrice, setLogPrice] = useState<string>('');
  const [logPharmacy, setLogPharmacy] = useState<string>('');
  const [logCity, setLogCity] = useState<string>('');
  const [savingLog, setSavingLog] = useState(false);

  const rows = useMemo(() => {
    return all
      .filter(b => {
        if (strengthFilter !== 'all' && b.strength !== strengthFilter) return false;
        if (formFilter !== 'all' && b.form !== formFilter) return false;
        if (beOnly && !getBrandQuality(b).beProven) return false;
        return true;
      })
      .sort((a, b) => a.unit - b.unit);
  }, [all, strengthFilter, formFilter, beOnly]);

  const activeRefId = rows.some(b => b.id === refId) ? refId : defaultRef(rows);
  const refBrand = brMap[activeRefId];

  // Cheapest unit price per strength|form group
  const { minBy, cntBy } = useMemo(() => {
    const minB: Record<string, number> = {};
    const cntB: Record<string, number> = {};
    rows.forEach(b => {
      const k = `${b.strength}|${b.form}`;
      minB[k] = minB[k] != null ? Math.min(minB[k], b.unit) : b.unit;
      cntB[k] = (cntB[k] || 0) + 1;
    });
    return { minBy: minB, cntBy: cntB };
  }, [rows]);

  // Street price observations for this molecule (approved only for charts/stats)
  const molLogs = useMemo(
    () =>
      allPrices
        .filter(r => brMap[r.brand]?.mol === id && r.status !== 'rejected')
        .sort((a, b) => b.date.localeCompare(a.date)),
    [allPrices, brMap, id]
  );

  const orderedByLogs = useMemo(() => {
    const counts: Record<string, number> = {};
    all.forEach(b => {
      counts[b.id] = molLogs.filter(r => r.brand === b.id && r.status !== 'pending').length;
    });
    return [...all].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  }, [all, molLogs]);

  const activeSpBrand = spBrandId && brMap[spBrandId]?.mol === id ? spBrandId : orderedByLogs[0]?.id || '';
  const activeLogBrand = logBrand && brMap[logBrand]?.mol === id ? logBrand : all[0]?.id || '';

  const spChartData = useMemo(() => {
    const b = brMap[activeSpBrand];
    if (!b) return null;
    const brandLogs = molLogs.filter(r => r.brand === activeSpBrand && r.status !== 'pending');
    if (!brandLogs.length) return { b, bars: [], cities: [], max: b.mrp };
    const byPh: Record<string, { sum: number; n: number; city: string }> = {};
    const byCity: Record<string, { sum: number; n: number }> = {};
    brandLogs.forEach(r => {
      (byPh[r.pharmacy] ||= { sum: 0, n: 0, city: r.city }).sum += r.price;
      byPh[r.pharmacy].n++;
      (byCity[r.city] ||= { sum: 0, n: 0 }).sum += r.price;
      byCity[r.city].n++;
    });
    const bars = Object.entries(byPh)
      .map(([ph, v]) => ({ ph, city: v.city, avg: v.sum / v.n, n: v.n }))
      .sort((x, y) => y.avg - x.avg);
    const cities = Object.entries(byCity).map(([c, v]) => ({ city: c, avg: v.sum / v.n }));
    const max = Math.max(b.mrp, ...bars.map(x => x.avg)) * 1.1;
    return { b, bars, cities, max };
  }, [activeSpBrand, brMap, molLogs]);

  if (!m) {
    return (
      <div className="empty">
        <p>Molecule not found.</p>
        <Link href="/" className="btn ghost" style={{ marginTop: 12 }}>
          <ArrowLeft size={16} /> {t('back')}
        </Link>
      </div>
    );
  }

  const info = infoOf(m);
  const qSummary = qualityRating(m, all);

  const toggleCmp = (brandId: string) => {
    setCmpIds(prev => {
      if (prev.includes(brandId)) return prev.filter(x => x !== brandId);
      if (prev.length >= 3) {
        toast(t('m_cmp_hint'));
        return prev;
      }
      return [...prev, brandId];
    });
  };

  const handleSaveObservation = async () => {
    const priceNum = Number(logPrice);
    if (!activeLogBrand || !(priceNum > 0)) {
      toast(t('log_invalid'), 'bad');
      return;
    }
    setSavingLog(true);
    try {
      const res = await addPriceObservation({
        brand: activeLogBrand,
        price: priceNum,
        pharmacy: logPharmacy.trim() || '—',
        city: logCity.trim() || '—',
      });
      setSpBrandId(activeLogBrand);
      setLogPrice('');
      if (res.outlierFlagged) {
        toast(`Saved & flagged for MAD moderation review: ${res.reason || 'outlier'}`, 'bad');
      } else {
        toast(t('log_saved'), 'ok');
      }
    } finally {
      setSavingLog(false);
    }
  };

  const cmpBrands = cmpIds.map(cid => brMap[cid]).filter(Boolean);
  const minCmpUnit = cmpBrands.length ? Math.min(...cmpBrands.map(b => b.unit)) : 0;

  return (
    <div>
      {/* Molecule Header */}
      <div className="mhead">
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="row" style={{ gap: 6, marginBottom: 8 }}>
            <span className="pill mint">{m.cls}</span>
            <Link href={`/class/${m.tc}`} className="pill violet" style={{ textDecoration: 'none' }}>
              <TcIcon tc={m.tc} size={13} /> {t('tc_' + m.tc)}
            </Link>
            {m.abx && <span className="pill amber">Antibiotic</span>}
            {m.abx && m.aware && (
              <span className={`aware ${m.aware}`}>{t('aware_' + m.aware)}</span>
            )}
            {m.nti && <span className="pill red">Narrow therapeutic index</span>}
            {m.imported && <span className="pill blue">{t('m_imported')}</span>}
            <span className="pill">
              {all.length} {t('m_brands')}
            </span>
          </div>
          <h2>{m.en}</h2>
          <div className="ur urname">{m.ur}</div>
          <div style={{ marginTop: 10 }}>
            <span className="eyebrow">{t('m_used')}</span>
            <BilingualBlock text={m.uses} />
          </div>
        </div>

        <div className="acts">
          <button type="button" className="btn ghost" onClick={() => setCardOpen(true)}>
            <FileText size={16} /> {t('m_card')}
          </button>
          <button
            type="button"
            className="btn"
            disabled={cmpIds.length < 2}
            onClick={() => setDrawerOpen(true)}
          >
            <Columns2 size={16} /> {t('m_cmp')} ({cmpIds.length})
          </button>
        </div>
      </div>

      {/* Main Grid + Rail */}
      <div className="results">
        <div>
          {/* Counselling Callout */}
          <div className="callout mint" style={{ marginBottom: 16 }}>
            <span className="eyebrow">{t('m_counsel')}</span>
            <BilingualBlock text={m.counsel} />
            {m.nti && (
              <div className="small" style={{ marginTop: 8, color: 'var(--red)', fontWeight: 700, display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} /> {t('m_nti')}
              </div>
            )}
            {m.abx && (
              <div className="small" style={{ marginTop: 8, color: 'var(--amber)', fontWeight: 700, display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} /> {t('m_abx')}
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="filters">
            <div className="grp">
              <span className="lbl">{t('m_strength')}</span>
              <button
                type="button"
                className={`chip ${strengthFilter === 'all' ? 'on' : ''}`}
                onClick={() => setStrengthFilter('all')}
              >
                {t('all')}
              </button>
              {strengths.map(s => (
                <button
                  key={s}
                  type="button"
                  className={`chip ${strengthFilter === s ? 'on' : ''}`}
                  onClick={() => setStrengthFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="grp">
              <span className="lbl">{t('m_form')}</span>
              <button
                type="button"
                className={`chip ${formFilter === 'all' ? 'on' : ''}`}
                onClick={() => setFormFilter('all')}
              >
                {t('all')}
              </button>
              {forms.map(f => (
                <button
                  key={f}
                  type="button"
                  className={`chip ${formFilter === f ? 'on' : ''}`}
                  onClick={() => setFormFilter(f)}
                >
                  {t('f_' + f)}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`chip ${beOnly ? 'on' : ''}`}
              onClick={() => setBeOnly(v => !v)}
              title="Filter to Bioequivalence / WHO-PQ verified brands"
            >
              <ShieldCheck size={14} /> {t('m_be_only')}
            </button>

            <div className="grp" style={{ marginLeft: 'auto' }}>
              <span className="lbl">{t('m_ref')}</span>
              <select
                value={activeRefId}
                onChange={e => setRefId(e.target.value)}
                style={{ width: 'auto', padding: '6px 10px', minHeight: 36 }}
              >
                {rows.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} {b.strength} {t('f_' + b.form)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Brand Comparison Table */}
          {rows.length === 0 ? (
            <div className="empty">{t('no_rows')}</div>
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: 'var(--radius)' }}>
            <table className="btable">
              <thead>
                <tr>
                  <th>{t('col_brand')}</th>
                  <th>{t('col_sf')}</th>
                  <th>{t('m_quality_col')}</th>
                  <th className="num">{t('col_pack')}</th>
                  <th className="num">{t('col_unit')}</th>
                  <th className="num">{t('col_save')}</th>
                  <th>{t('col_seen')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map(b => {
                  const k = `${b.strength}|${b.form}`;
                  const best = b.unit === minBy[k] && cntBy[k] > 1;
                  const isRef = b.id === activeRefId;
                  const comparable = refBrand && sameSF(refBrand, b);
                  const pct = comparable && refBrand ? savePct(refBrand, b) : 0;
                  const seen = computeSeenStats(b, allPrices);
                  const qual = getBrandQuality(b);

                  return (
                    <tr key={b.id} className={`${best ? 'best' : ''} ${isRef ? 'ref' : ''}`}>
                      <td className="full">
                        <label className="ck">
                          <input
                            type="checkbox"
                            checked={cmpIds.includes(b.id)}
                            onChange={() => toggleCmp(b.id)}
                            aria-label={`${t('compare')} ${b.name}`}
                          />
                          <span>
                            <span className="name">{b.name}</span>{' '}
                            {b.orig && <span className="pill coral">{t('orig')}</span>}{' '}
                            {best && (
                              <span className="pill mint">
                                <Star size={11} /> {t('cheapest')}
                              </span>
                            )}{' '}
                            {b.imported && <span className="pill blue">{t('m_imported')}</span>}
                            <br />
                            <span className="sub">{b.mfr}</span>
                          </span>
                        </label>
                      </td>
                      <td data-l={t('col_sf')}>
                        {b.strength}
                        <br />
                        <span className="sub">{t('f_' + b.form)}</span>
                      </td>
                      <td data-l={t('m_quality_col')}>
                        <span
                          className={`pill ${
                            qual.tier === 'originator' || qual.tier === 'who_pq'
                              ? 'mint'
                              : qual.tier === 'drap_be'
                              ? 'blue'
                              : ''
                          }`}
                          title={qual.note}
                        >
                          <Award size={11} /> {qual.badge}
                        </span>
                        <div className="sub" style={{ marginTop: 2 }}>
                          {qual.score}/100
                        </div>
                      </td>
                      <td className="num" data-l={t('col_pack')}>
                        {b.packLabel}
                        <br />
                        <span className="sub">{rs(b.mrp)}</span>
                      </td>
                      <td className="num" data-l={t('col_unit')}>
                        <span className="unit">
                          {rs2(b.unit)} <small>/ {unitLabel(b, lang)}</small>
                        </span>
                      </td>
                      <td className="num" data-l={t('col_save')}>
                        {!comparable ? (
                          <span className="muted">—</span>
                        ) : isRef ? (
                          <span className="save zero">
                            <Flag size={11} /> {t('ref_badge')}
                          </span>
                        ) : pct > 0.5 ? (
                          <span className="save down">−{pct.toFixed(0)}%</span>
                        ) : pct < -0.5 ? (
                          <span className="save up">+{(-pct).toFixed(0)}%</span>
                        ) : (
                          <span className="save up">≈</span>
                        )}
                      </td>
                      <td className="full seen" data-l={t('col_seen')}>
                        {seen ? (
                          <>
                            <b>{rs(seen.avg)}</b> {t('seen_avg')} · {seen.n}× ·{' '}
                            <span
                              style={{
                                color: seen.delta > 0 ? 'var(--coral-deep)' : 'var(--mint-ink)',
                              }}
                            >
                              {seen.delta > 0 ? '+' : ''}
                              {seen.delta.toFixed(0)}% {t('seen_vs')}
                            </span>
                          </>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="full">
                        <div className="rowacts">
                          <button
                            type="button"
                            className={`btn sm ${best ? '' : 'ghost'}`}
                            onClick={() => setAddModalBrandId(b.id)}
                          >
                            <Plus size={14} /> {t('add')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          )}

          <p className="small muted" style={{ margin: '10px 2px 0' }}>
            {t('m_note_same')} {t('m_cmp_hint')}
          </p>

          {/* 6-Section Drug Information Accordion */}
          <div className="card info" style={{ marginTop: 18 }}>
            <h4 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={15} style={{ color: 'var(--mint)' }} /> {t('di_title')}
            </h4>
            {[
              { key: 'se', icon: Activity, label: t('di_se'), data: info.se },
              { key: 'ci', icon: AlertTriangle, label: t('di_ci'), data: info.ci },
              { key: 'preg', icon: Heart, label: t('di_preg'), data: info.preg },
              { key: 'lact', icon: Baby, label: t('di_lact'), data: info.lact },
              { key: 'store', icon: Box, label: t('di_store'), data: info.store },
              { key: 'missed', icon: Clock, label: t('di_missed'), data: info.missed },
            ].map(({ key, icon: Icon, label, data }) => (
              <details key={key}>
                <summary>
                  <Icon size={18} style={{ color: 'var(--mint)', flexShrink: 0 }} />
                  <span>{label}</span>
                  <ChevronDown size={18} className="chev" style={{ marginLeft: 'auto', color: 'var(--muted)' }} />
                </summary>
                <div className="ibody">
                  <BilingualBlock text={data} />
                </div>
              </details>
            ))}
            <p className="small muted" style={{ margin: '10px 0 0' }}>
              {t('di_note')}
            </p>
          </div>
        </div>

        {/* Right Rail */}
        <aside className="rail">
          {/* Quick Facts + Bioequivalence / Quality Summary */}
          <div className="card">
            <h4 style={{ marginTop: 0 }}>{t('m_facts')}</h4>
            <div className="small" style={{ display: 'grid', gap: 5 }}>
              <div>
                <b>{t('m_class')}:</b> {m.cls}
              </div>
              <div>
                <b>{t('m_tc')}:</b> <Link href={`/class/${m.tc}`}>{t('tc_' + m.tc)}</Link>
              </div>
              <div>
                <b>{t('m_strength')}:</b> {strengths.join(', ')}
              </div>
              <div>
                <b>{t('m_form')}:</b> {forms.map(f => t('f_' + f)).join(', ')}
              </div>
              <div>
                <b>{t('m_brands')}:</b> {all.length}
              </div>
              {m.abx && m.aware && (
                <div>
                  <b>{t('m_aware')}:</b>{' '}
                  <span className={`aware ${m.aware}`}>{t('aware_' + m.aware)}</span>
                </div>
              )}
              <div
                style={{
                  marginTop: 6,
                  padding: '9px 11px',
                  borderRadius: 10,
                  background: 'var(--tint)',
                  border: '1px solid var(--line)',
                }}
              >
                <div style={{ fontWeight: 800, color: 'var(--mint-ink)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <ShieldCheck size={15} /> {t('m_quality')}
                </div>
                <div style={{ marginTop: 3 }}>{qSummary.summary}</div>
                {qSummary.bestValueBe && (
                  <div className="muted" style={{ marginTop: 3 }}>
                    Best value BE brand: <b>{qSummary.bestValueBe.name}</b> ({rs2(qSummary.bestValueBe.unit)}/
                    {unitLabel(qSummary.bestValueBe, lang)})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Street Prices by Pharmacy Bar Chart */}
          <div className="card">
            <h4 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <BarChart3 size={15} style={{ color: 'var(--mint)' }} /> {t('sp_title')}
            </h4>
            <p className="small muted" style={{ margin: '0 0 8px' }}>
              {t('sp_lead')}
            </p>
            <select value={activeSpBrand} onChange={e => setSpBrandId(e.target.value)}>
              {orderedByLogs.map(b => {
                const cnt = molLogs.filter(r => r.brand === b.id && r.status !== 'pending').length;
                return (
                  <option key={b.id} value={b.id}>
                    {b.name} {b.strength} · {cnt} {t('sp_obs')}
                  </option>
                );
              })}
            </select>

            <div style={{ marginTop: 12 }}>
              {!spChartData || spChartData.bars.length === 0 ? (
                <div className="small muted" style={{ padding: '8px 0' }}>
                  {t('sp_none')}
                </div>
              ) : (
                <>
                  <div className="hbars">
                    {spChartData.bars.map(x => (
                      <div key={x.ph} className="hbar">
                        <div className="lab" title={x.ph}>
                          {x.ph}
                          <small>
                            {x.city} · {x.n}×
                          </small>
                        </div>
                        <div className="trk">
                          <i
                            className={x.avg > spChartData.b.mrp ? 'over' : ''}
                            style={{ width: `${Math.min(100, (x.avg / spChartData.max) * 100).toFixed(1)}%` }}
                          />
                          <span
                            className="mrp"
                            style={{ left: `${((spChartData.b.mrp / spChartData.max) * 100).toFixed(1)}%` }}
                            title={`${t('sp_mrp')} ${rs(spChartData.b.mrp)}`}
                          />
                        </div>
                        <div className="val">{rs(x.avg)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="legend">
                    <span>
                      <i style={{ background: 'var(--mint)' }} />
                      {t('sp_below')}
                    </span>
                    <span>
                      <i style={{ background: 'var(--coral)' }} />
                      {t('sp_above')}
                    </span>
                    <span>
                      <i style={{ background: 'var(--ink)', width: 3 }} />
                      {t('sp_mrp')} {rs(spChartData.b.mrp)}
                    </span>
                  </div>
                  <div className="h4">{t('sp_city')}</div>
                  <div className="row">
                    {spChartData.cities.map(c => (
                      <span key={c.city} className="pill">
                        {c.city} · {rs(c.avg)}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Log Observed Street Price + Nearby Pharmacies Map Button */}
          <div className="card">
            <h4 style={{ marginTop: 0 }}>{t('m_log')}</h4>
            <p className="small muted" style={{ margin: '0 0 6px' }}>
              {t('m_log_lead')}
            </p>
            <label className="f">{t('col_brand')}</label>
            <select value={activeLogBrand} onChange={e => setLogBrand(e.target.value)}>
              {all.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name} {b.strength} · {b.packLabel}
                </option>
              ))}
            </select>
            <label className="f">{t('log_price')}</label>
            <input
              type="number"
              min={1}
              inputMode="numeric"
              value={logPrice}
              onChange={e => setLogPrice(e.target.value)}
              placeholder="e.g. 340"
            />
            <div className="cols">
              <div>
                <label className="f">{t('log_pharmacy')}</label>
                <input
                  type="text"
                  maxLength={60}
                  value={logPharmacy}
                  onChange={e => setLogPharmacy(e.target.value)}
                  placeholder="Servaid, D. Watson…"
                />
              </div>
              <div>
                <label className="f">{t('log_city')}</label>
                <input
                  type="text"
                  maxLength={40}
                  value={logCity}
                  onChange={e => setLogCity(e.target.value)}
                  placeholder="Lahore, Karachi…"
                />
              </div>
            </div>

            <div className="row" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn coral"
                disabled={savingLog}
                onClick={handleSaveObservation}
              >
                <Coins size={16} /> {savingLog ? 'Saving…' : t('log_save')}
              </button>
              <button type="button" className="btn ghost" onClick={() => setMapOpen(true)}>
                <MapPin size={16} /> {t('nearby')}
              </button>
            </div>

            <h4>{t('log_recent')}</h4>
            {molLogs.length === 0 ? (
              <div className="small muted">{t('log_none')}</div>
            ) : (
              molLogs.slice(0, 6).map(r => (
                <div
                  key={r.id}
                  className="small"
                  style={{ padding: '6px 0', borderBottom: '1px solid var(--tint-2)' }}
                >
                  <b>{brMap[r.brand]?.name}</b> {brMap[r.brand]?.strength} · <b>{rs(r.price)}</b>{' '}
                  {r.status === 'pending' && <span className="pill amber">{t('crowd_pending')}</span>}{' '}
                  <span className="muted">
                    {r.pharmacy}, {r.city} · {r.date}
                    {r.seed ? ' · seed' : ''}
                  </span>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>

      {/* Compare Drawer */}
      {drawerOpen && cmpBrands.length >= 2 && (
        <>
          <div className="drawer-scrim" onClick={() => setDrawerOpen(false)} />
          <aside className="drawer-panel">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '16px 20px 12px',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {t('m_cmp')} · {localizedName(lang, m)}
              </h2>
              <button
                className="btn ghost sm"
                style={{ marginLeft: 'auto', padding: 6 }}
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '16px 20px 30px', overflow: 'auto' }}>
              <table className="cmp">
                <thead>
                  <tr>
                    <th />
                    {cmpBrands.map(b => (
                      <th
                        key={b.id}
                        style={{
                          width: 'auto',
                          color: 'var(--ink)',
                          fontSize: '0.96rem',
                          textTransform: 'none',
                          letterSpacing: 0,
                        }}
                      >
                        {b.name} {b.orig && <span className="pill coral">{t('orig')}</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>{t('mfr')}</th>
                    {cmpBrands.map(b => (
                      <td key={b.id}>{b.mfr}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>{t('m_quality_col')}</th>
                    {cmpBrands.map(b => {
                      const q = getBrandQuality(b);
                      return (
                        <td key={b.id} className={q.beProven ? 'best' : ''}>
                          <span className={`pill ${q.beProven ? 'mint' : ''}`}>{q.label}</span>
                          <div className="small muted">{q.score}/100</div>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <th>{t('m_strength')}</th>
                    {cmpBrands.map(b => (
                      <td key={b.id}>{b.strength}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>{t('m_form')}</th>
                    {cmpBrands.map(b => (
                      <td key={b.id}>{t('f_' + b.form)}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>{t('pack')}</th>
                    {cmpBrands.map(b => (
                      <td key={b.id}>{b.packLabel}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>{t('mrp')}</th>
                    {cmpBrands.map(b => (
                      <td key={b.id}>{rs(b.mrp)}</td>
                    ))}
                  </tr>
                  <tr>
                    <th>{t('col_unit')}</th>
                    {cmpBrands.map(b => (
                      <td key={b.id} className={b.unit === minCmpUnit ? 'best' : ''}>
                        <b>{rs2(b.unit)}</b> / {unitLabel(b, lang)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th>{t('monthly1')}</th>
                    {cmpBrands.map(b => (
                      <td key={b.id} className={b.unit === minCmpUnit ? 'best' : ''}>
                        {rs(b.unit * 30)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th />
                    {cmpBrands.map(b => (
                      <td key={b.id}>
                        <button
                          className="btn sm"
                          onClick={() => {
                            setDrawerOpen(false);
                            setAddModalBrandId(b.id);
                          }}
                        >
                          <Plus size={14} /> {t('add')}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </aside>
        </>
      )}

      {/* Printable Medicine Card Modal */}
      {cardOpen && refBrand && (
        <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setCardOpen(false)}>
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
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{t('m_card')}</h2>
              <button
                className="btn ghost sm"
                style={{ marginLeft: 'auto', padding: 6 }}
                onClick={() => setCardOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '18px 22px 24px' }}>
              <div className="pcard">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    borderBottom: '1px solid var(--line)',
                    paddingBottom: 10,
                  }}
                >
                  <div>
                    <div className="eyebrow">Dawai · Medicine card</div>
                    <h2 style={{ fontSize: '1.45rem', marginTop: 2 }}>{m.en}</h2>
                    <div className="ur" style={{ textAlign: 'left', color: 'var(--mint-deep)' }}>
                      {m.ur}
                    </div>
                  </div>
                  <div className="small muted" style={{ textAlign: 'right' }}>
                    {m.cls}
                    <br />
                    {refBrand.strength} {t('f_' + refBrand.form)}
                  </div>
                </div>

                <h4>{t('m_used')}</h4>
                <BilingualBlock text={m.uses} />

                <h4>{t('m_counsel')}</h4>
                <BilingualBlock text={m.counsel} />

                <h4>{t('di_missed')}</h4>
                <BilingualBlock text={info.missed} />

                <h4>{t('di_store')}</h4>
                <BilingualBlock text={info.store} />

                <h4>Interchangeable brands ({refBrand.strength})</h4>
                <table>
                  <thead>
                    <tr>
                      <th>{t('col_brand')}</th>
                      <th>{t('mfr')}</th>
                      <th>{t('m_quality_col')}</th>
                      <th>{t('col_pack')}</th>
                      <th>{t('col_unit')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {all
                      .filter(x => sameSF(x, refBrand))
                      .sort((a, b) => a.unit - b.unit)
                      .map(b => (
                        <tr key={b.id}>
                          <td>
                            <b>{b.name}</b>
                          </td>
                          <td>{b.mfr}</td>
                          <td>{getBrandQuality(b).badge}</td>
                          <td>
                            {b.packLabel} ({rs(b.mrp)})
                          </td>
                          <td>
                            <b>{rs2(b.unit)}</b>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                <div
                  style={{
                    fontSize: '0.76rem',
                    color: 'var(--muted)',
                    marginTop: 14,
                    borderTop: '1px dashed var(--line)',
                    paddingTop: 8,
                  }}
                >
                  Dawai · Illustrative seed prices — verify against DRAP MRP and your pharmacist. Not medical advice.
                </div>
              </div>

              <div className="row noprint" style={{ marginTop: 16 }}>
                <button type="button" className="btn" onClick={() => window.print()}>
                  <Printer size={16} /> {t('print')}
                </button>
                <button type="button" className="btn ghost" onClick={() => setCardOpen(false)}>
                  {t('close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nearby Pharmacies Leaflet Map Modal */}
      <PharmacyMapModal open={mapOpen} onClose={() => setMapOpen(false)} molecule={m} />
    </div>
  );
}
