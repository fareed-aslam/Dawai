'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Baby,
  Box,
  Camera,
  Check,
  CheckCircle2,
  Edit3,
  Heart,
  Pill,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import {
  AGE_OPTS,
  ALLERGY_OPTS,
  cheapestEq,
  checkInteractions,
  COND_OPTS,
  courseActive,
  daysOfStock,
  expiryStatus,
  EXTRAS,
  INTERACTIONS,
  isLiquidOld,
  itemMonthly,
  personAlerts,
  personKey,
  profileAlerts,
  stockIssues,
  whoLabel,
} from '@/lib/domain';
import { localizedName } from '@/i18n';
import { doseText, fill, rs, WHO_LIST } from '@/lib/utils';
import { BilingualBlock } from '@/components/BilingualBlock';
import type { AgeBand, CabinetItem, FamilyProfile, WhoKey } from '@/types/dawai';

function CabinetContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [tab, setTab] = useState<'cab' | 'family' | 'stock'>(
    initialTab === 'family' || initialTab === 'stock' ? initialTab : 'cab'
  );

  const {
    cabinet,
    setCabinet,
    removeCabinetItem,
    updateCabinetItem,
    extras,
    toggleExtra,
    family,
    saveFamilyProfile,
    removeFamilyProfile,
    molecules,
    molMap,
    brands,
    brMap,
    loadDemo,
    setOcrModalOpen,
    lang,
    t,
    toast,
  } = useDawai();

  // Family form & check-a-medicine modals
  const [profModal, setProfModal] = useState<Partial<FamilyProfile> | null>(null);
  const [checkProf, setCheckProf] = useState<FamilyProfile | null>(null);
  const [checkMolId, setCheckMolId] = useState<string>(molecules[0]?.id || 'paracetamol');

  const issues = useMemo(() => stockIssues(cabinet, brMap), [cabinet, brMap]);

  // Group cabinet items by person
  const byPerson = useMemo(() => {
    const map = new Map<string, CabinetItem[]>();
    cabinet.forEach(it => {
      if (!brMap[it.brand]) return;
      const pk = personKey(it);
      const arr = map.get(pk) || [];
      arr.push(it);
      map.set(pk, arr);
    });
    return [...map.entries()];
  }, [cabinet, brMap]);

  const { totalMonthly, totalSaving } = useMemo(() => {
    let tot = 0;
    let sav = 0;
    cabinet.forEach(it => {
      const b = brMap[it.brand];
      if (!b || !courseActive(it)) return;
      const cur = itemMonthly(it, brMap);
      const ch = cheapestEq(b, brands);
      const chCost = ch.unit * it.dose * 30;
      tot += cur;
      sav += Math.max(0, cur - chCost);
    });
    return { totalMonthly: tot, totalSaving: sav };
  }, [brands, brMap, cabinet]);

  const saveRatio = totalMonthly > 0 ? Math.min(1, totalSaving / totalMonthly) : 0;
  const ringCirc = 2 * Math.PI * 20;

  const handleSwitch = (item: CabinetItem) => {
    const b = brMap[item.brand];
    if (!b) return;
    if (molMap[b.mol]?.nti && !window.confirm(t('c_nti_sw'))) return;
    const ch = cheapestEq(b, brands);
    updateCabinetItem(item.id, { brand: ch.id });
    toast(`${t('c_switched')} → ${ch.name}`, 'ok');
  };

  // Stock & expiry sorted by urgency
  const sortedStock = useMemo(() => {
    const rank = (it: CabinetItem) => {
      const ex = expiryStatus(it.expiry);
      const dos = daysOfStock(it);
      if (ex.status === 'expired') return 0;
      if (isLiquidOld(it, brMap)) return 1;
      if (dos != null && dos <= 7) return 2;
      if (ex.status === 'soon') return 3;
      return 4;
    };
    return [...cabinet].filter(it => brMap[it.brand]).sort((a, b) => rank(a) - rank(b));
  }, [cabinet, brMap]);

  const stockKpis = useMemo(() => {
    let expired = 0;
    let soon = 0;
    let refill = 0;
    sortedStock.forEach(it => {
      const ex = expiryStatus(it.expiry);
      const dos = daysOfStock(it);
      if (ex.status === 'expired') expired++;
      else if (ex.status === 'soon') soon++;
      if (dos != null && dos <= 7) refill++;
    });
    return { expired, soon, refill, total: sortedStock.length };
  }, [sortedStock]);

  return (
    <div>
      <div className="phead">
        <div>
          <h2>{t('c_title')}</h2>
          <p>{t('c_lead')}</p>
        </div>
        <div className="acts">
          <button type="button" className="btn ghost" onClick={() => setOcrModalOpen(true)}>
            <Camera size={16} /> {t('c_ocr')}
          </button>
          {cabinet.length > 0 && (
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                setCabinet([]);
                toast(t('removed'));
              }}
            >
              <Trash2 size={16} /> {t('c_clear')}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button type="button" className={tab === 'cab' ? 'on' : ''} onClick={() => setTab('cab')}>
          <Pill size={16} /> {t('tab_cab')}
          {cabinet.length > 0 && <span className="cnt">{cabinet.length}</span>}
        </button>
        <button type="button" className={tab === 'family' ? 'on' : ''} onClick={() => setTab('family')}>
          <Users size={16} /> {t('tab_family')}
          {family.length > 0 && <span className="cnt">{family.length}</span>}
        </button>
        <button type="button" className={tab === 'stock' ? 'on' : ''} onClick={() => setTab('stock')}>
          <Box size={16} /> {t('tab_stock')}
          {issues.length > 0 && <span className="cnt">{issues.length}</span>}
        </button>
      </div>

      {/* TAB 1: CABINET */}
      {tab === 'cab' && (
        <>
          {cabinet.length === 0 ? (
            <div className="empty">
              <Pill size={40} style={{ color: 'var(--mint)', margin: '0 auto 10px' }} />
              <p style={{ maxWidth: 460, margin: '0 auto 16px' }}>{t('c_empty')}</p>
              <div className="row" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn" onClick={loadDemo}>
                  <Sparkles size={16} /> {t('c_demo')}
                </button>
                <Link href="/" className="btn ghost">
                  <Search size={16} /> {t('nav_search')}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* KPIs */}
              <div className="kpis">
                <div className="kpi">
                  <Wallet size={24} className="kic" />
                  <div className="k">{t('c_total')}</div>
                  <div className="v">{rs(totalMonthly)}</div>
                  <div className="small muted">{t('c_month')}</div>
                </div>

                <div className="kpi coral">
                  <svg className="ring" viewBox="0 0 52 52" aria-hidden="true">
                    <circle cx="26" cy="26" r="20" fill="none" stroke="var(--tint-2)" strokeWidth="5" />
                    <circle
                      cx="26"
                      cy="26"
                      r="20"
                      fill="none"
                      stroke="var(--coral)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringCirc * (1 - saveRatio)}
                      transform="rotate(-90 26 26)"
                    />
                    <text x="26" y="30" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--coral-deep)">
                      {Math.round(saveRatio * 100)}%
                    </text>
                  </svg>
                  <div className="k">{t('c_save')}</div>
                  <div className="v">{rs(totalSaving)}</div>
                  <div className="small muted">{t('c_save_s')}</div>
                  <div className="meter">
                    <i style={{ width: `${Math.round(saveRatio * 100)}%` }} />
                  </div>
                </div>

                <div className="kpi">
                  <Users size={24} className="kic" />
                  <div className="k">{t('c_items')}</div>
                  <div className="v">{cabinet.length}</div>
                  <div className="small muted">
                    {byPerson.length} {t('c_people')}
                  </div>
                </div>
              </div>

              {/* Per-person cards */}
              {byPerson.map(([pk, items]) => {
                const activeItems = items.filter(it => courseActive(it));
                const personExtras = extras[pk] || [];
                const warns = checkInteractions(activeItems, personExtras, molMap, brMap);
                const prof = family.find(p => p.who === items[0].who);
                const pAlerts = personAlerts(items[0].who, activeItems, family, molMap, brMap, lang);

                return (
                  <div key={pk} className="card" style={{ marginBottom: 16 }}>
                    <div className="row" style={{ marginBottom: 12, justifyContent: 'space-between' }}>
                      <div className="row">
                        <h3 style={{ fontSize: '1.12rem', fontWeight: 800 }}>
                          {prof ? prof.name : whoLabel(items[0], lang)}
                        </h3>
                        <span className="pill">{items.length} {t('c_items').toLowerCase()}</span>
                        {!prof && items[0].who !== 'other' && (
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => {
                              setTab('family');
                              setProfModal({
                                who: items[0].who,
                                name: whoLabel(items[0], lang),
                                age: 'adult',
                                sex: 'f',
                                pregnant: false,
                                lactating: false,
                                allergies: [],
                                conditions: [],
                                notes: '',
                              });
                            }}
                          >
                            <UserPlus size={13} /> {t('c_set_profile')}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Items */}
                    {items.map(it => {
                      const b = brMap[it.brand];
                      if (!b) return null;
                      const m = molMap[b.mol];
                      const active = courseActive(it);
                      const mo = itemMonthly(it, brMap);
                      const ch = cheapestEq(b, brands);
                      const sav = active ? Math.max(0, mo - ch.unit * it.dose * 30) : 0;
                      const exp = expiryStatus(it.expiry);

                      return (
                        <div key={it.id} className="item">
                          <div>
                            <Link
                              href={`/molecule/${b.mol}?ref=${encodeURIComponent(b.id)}`}
                              style={{ fontWeight: 800, textDecoration: 'none', color: 'var(--ink)' }}
                            >
                              {b.name}
                            </Link>{' '}
                            <span className="small muted">
                              {b.strength} {t('f_' + b.form)}
                            </span>
                            {m?.nti && (
                              <span className="pill red" style={{ marginLeft: 6 }}>
                                NTI
                              </span>
                            )}
                            {exp.status === 'expired' && (
                              <span className="pill red" style={{ marginLeft: 6 }}>
                                {t('st_expired')}
                              </span>
                            )}
                            {exp.status === 'soon' && (
                              <span className="pill amber" style={{ marginLeft: 6 }}>
                                {t('st_soon')}
                              </span>
                            )}
                            <div className="small muted">
                              {m ? localizedName(lang, m) : b.mol} · {doseText(it.dose, b, lang)} {t('c_dose')}
                              {it.until && ` · ${t('c_until')} ${it.until}`}
                            </div>
                          </div>

                          <div>
                            <div style={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                              {active ? `${rs(mo)} ${t('c_month')}` : t('rx_done')}
                            </div>
                            <div className="small muted">{b.mfr}</div>
                          </div>

                          <div className="small">
                            {ch.id === b.id || sav < 5 ? (
                              <span className="pill mint">
                                <Check size={12} /> {t('c_same')}
                              </span>
                            ) : (
                              <div>
                                {t('c_cheapest')}: <b>{ch.name}</b>
                                <div style={{ color: 'var(--coral-deep)', fontWeight: 800 }}>
                                  {rs(sav)} {t('c_savemo')}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="row" style={{ justifyContent: 'flex-end' }}>
                            {ch.id !== b.id && sav >= 5 && (
                              <button
                                type="button"
                                className="btn sm"
                                onClick={() => handleSwitch(it)}
                              >
                                <RefreshCw size={13} /> {t('c_switch')}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn ghost sm"
                              onClick={() => {
                                removeCabinetItem(it.id);
                                toast(t('removed'));
                              }}
                              aria-label={t('c_remove')}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Also taking / planned extras */}
                    <div style={{ marginTop: 12 }}>
                      <div className="h4" style={{ marginTop: 8 }}>
                        {t('c_extras')}
                      </div>
                      <div className="chips">
                        {EXTRAS.map(ex => {
                          const on = personExtras.includes(ex.id);
                          return (
                            <button
                              key={ex.id}
                              type="button"
                              className={`chip ${on ? 'coral on' : ''}`}
                              onClick={() => toggleExtra(pk, ex.id)}
                            >
                              {localizedName(lang, ex)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactions */}
                    <div style={{ marginTop: 14 }}>
                      <div className="h4">{t('c_inter')}</div>
                      {warns.length === 0 ? (
                        <div className="callout mint small">
                          <CheckCircle2 size={15} style={{ display: 'inline', marginRight: 6 }} />
                          {fill(t('c_inter_none'), { n: INTERACTIONS.length })}
                        </div>
                      ) : (
                        warns.map((w, idx) => (
                          <div key={idx} className={`warn ${w.sev}`}>
                            <span
                              className={`pill ${
                                w.sev === 'high' ? 'red' : w.sev === 'moderate' ? 'amber' : 'blue'
                              }`}
                              style={{ justifyContent: 'center', height: 'fit-content' }}
                            >
                              {t('sev_' + w.sev)}
                            </span>
                            <div>
                              <h4 style={{ margin: '0 0 4px', textTransform: 'none', color: 'var(--ink)', fontSize: '0.95rem' }}>
                                {w.t} <span className="small muted">({w.parties.join(' + ')})</span>
                              </h4>
                              <BilingualBlock text={{ en: w.en, ur: w.ur }} className="small" />
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Profile alerts */}
                    <div style={{ marginTop: 14 }}>
                      <div className="h4">{t('c_profile')}</div>
                      {pAlerts.length === 0 ? (
                        <div className="small muted">{t('c_profile_none')}</div>
                      ) : (
                        pAlerts.map((a, idx) => (
                          <div key={idx} className={`warn ${a.sev}`}>
                            <span
                              className={`pill ${a.sev === 'high' ? 'red' : 'amber'}`}
                              style={{ height: 'fit-content' }}
                            >
                              {t('sev_' + a.sev)}
                            </span>
                            <div className="small">
                              {a.brandName && <b>{a.brandName}: </b>}
                              {a.msg}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </>
      )}

      {/* TAB 2: FAMILY PROFILES */}
      {tab === 'family' && (
        <div>
          <div className="row" style={{ marginBottom: 14, justifyContent: 'space-between' }}>
            <p className="muted" style={{ margin: 0, maxWidth: 680 }}>
              {t('f_lead')}
            </p>
            <button
              type="button"
              className="btn"
              onClick={() =>
                setProfModal({
                  who: 'me',
                  name: '',
                  age: 'adult',
                  sex: 'f',
                  pregnant: false,
                  lactating: false,
                  allergies: [],
                  conditions: [],
                  notes: '',
                })
              }
            >
              <Plus size={16} /> {t('f_add')}
            </button>
          </div>

          {family.length === 0 ? (
            <div className="empty">
              <Users size={38} style={{ color: 'var(--mint)', margin: '0 auto 10px' }} />
              <p style={{ maxWidth: 460, margin: '0 auto 14px' }}>{t('f_none')}</p>
              <button type="button" className="btn" onClick={loadDemo}>
                <Sparkles size={16} /> {t('c_demo')}
              </button>
            </div>
          ) : (
            <div className="fams">
              {family.map(p => {
                const pItems = cabinet.filter(it => personKey(it) === p.who);
                const alerts = personAlerts(p.who, pItems.filter(c => courseActive(c)), family, molMap, brMap, lang);

                return (
                  <div key={p.id} className="fam">
                    <div className="row" style={{ marginBottom: 8 }}>
                      <div className="av">{(p.name || '?').slice(0, 1).toUpperCase()}</div>
                      <div>
                        <h3 style={{ fontSize: '1.06rem', fontWeight: 800 }}>{p.name}</h3>
                        <div className="small muted">
                          {pItems.length} {t('f_items')}
                          {alerts.length > 0 && (
                            <>
                              {' '}
                              · <span style={{ color: 'var(--red)', fontWeight: 700 }}>{alerts.length} alerts</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="row" style={{ gap: 5 }}>
                      <span className="pill">{t('age_' + p.age)}</span>
                      <span className="pill">{t(p.sex === 'f' ? 'f_sex_f' : 'f_sex_m')}</span>
                      {p.pregnant && (
                        <span className="pill violet">
                          <Heart size={11} /> {t('f_preg')}
                        </span>
                      )}
                      {p.lactating && (
                        <span className="pill violet">
                          <Baby size={11} /> {t('f_lact')}
                        </span>
                      )}
                    </div>

                    <div className="row" style={{ gap: 5, marginTop: 8 }}>
                      {p.allergies.map(a => (
                        <span key={a} className="pill coral">
                          {t('al_' + a)}
                        </span>
                      ))}
                      {p.conditions.map(c => (
                        <span key={c} className="pill amber">
                          {t('cd_' + c)}
                        </span>
                      ))}
                      {p.allergies.length === 0 && p.conditions.length === 0 && (
                        <span className="small muted">{t('f_no_tags')}</span>
                      )}
                    </div>

                    {p.notes && (
                      <div className="small muted" style={{ marginTop: 8 }}>
                        {p.notes}
                      </div>
                    )}

                    {alerts.length > 0 && (
                      <div style={{ marginTop: 10 }}>
                        {alerts.slice(0, 3).map((a, idx) => (
                          <div key={idx} className={`callout ${a.sev === 'high' ? 'red' : 'amber'} small`} style={{ marginBottom: 6, padding: '7px 10px' }}>
                            <b>{a.brandName}:</b> {a.msg}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="row" style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => {
                          setCheckProf(p);
                          setCheckMolId(molecules[0]?.id || 'paracetamol');
                        }}
                      >
                        <Search size={13} /> {t('f_check')}
                      </button>
                      <button type="button" className="btn ghost sm" onClick={() => setProfModal(p)}>
                        <Edit3 size={13} /> {t('edit')}
                      </button>
                      <button
                        type="button"
                        className="btn danger sm"
                        onClick={() => {
                          if (window.confirm(t('f_delete_q'))) {
                            removeFamilyProfile(p.id);
                            toast(t('f_removed'));
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: STOCK & EXPIRY */}
      {tab === 'stock' && (
        <div>
          <p className="muted" style={{ margin: '0 0 14px' }}>
            {t('st_lead')}
          </p>

          <div className="kpis four">
            <div className="kpi red">
              <AlertTriangle size={22} className="kic" />
              <div className="k">{t('st_kpi_exp')}</div>
              <div className="v">{stockKpis.expired}</div>
            </div>
            <div className="kpi amber">
              <AlertTriangle size={22} className="kic" />
              <div className="k">{t('st_kpi_soon')}</div>
              <div className="v">{stockKpis.soon}</div>
            </div>
            <div className="kpi coral">
              <RefreshCw size={22} className="kic" />
              <div className="k">{t('st_kpi_refill')}</div>
              <div className="v">{stockKpis.refill}</div>
            </div>
            <div className="kpi">
              <Box size={22} className="kic" />
              <div className="k">{t('st_kpi_ok')}</div>
              <div className="v">{stockKpis.total}</div>
            </div>
          </div>

          {sortedStock.length === 0 ? (
            <div className="empty">{t('st_none')}</div>
          ) : (
            <div>
              {sortedStock.map(it => {
                const b = brMap[it.brand];
                if (!b) return null;
                const ex = expiryStatus(it.expiry);
                const dos = daysOfStock(it);
                const liqOld = isLiquidOld(it, brMap);
                const isLiquid = ['syrup', 'suspension', 'drops'].includes(b.form);

                return (
                  <div
                    key={it.id}
                    className={`stock ${ex.status === 'expired' ? 'expired' : ex.status === 'soon' ? 'soon' : ''}`}
                  >
                    <div>
                      <b>{b.name}</b> <span className="small muted">{b.strength} · {whoLabel(it, lang)}</span>
                      <div className="row" style={{ gap: 5, marginTop: 4 }}>
                        {ex.status === 'expired' && <span className="pill red">{t('st_expired')}</span>}
                        {ex.status === 'soon' && <span className="pill amber">{t('st_soon')} ({ex.daysLeft}d)</span>}
                        {ex.status === 'ok' && <span className="pill mint">{t('st_ok')}</span>}
                        {ex.status === 'unknown' && <span className="pill">{t('st_unknown')}</span>}
                        {dos != null && dos <= 7 && (
                          <span className="pill coral">
                            {t('st_refill')} ({dos}d {t('st_left')})
                          </span>
                        )}
                        {liqOld && <span className="pill red">{t('st_liquid_old')}</span>}
                      </div>
                    </div>

                    <div>
                      <span className="eyebrow" style={{ display: 'block', marginBottom: 2 }}>{t('st_expiry')}</span>
                      <input
                        type="month"
                        value={it.expiry || ''}
                        onChange={e => updateCabinetItem(it.id, { expiry: e.target.value || undefined })}
                        style={{ minHeight: 36, padding: '5px 8px' }}
                      />
                    </div>

                    <div>
                      <span className="eyebrow" style={{ display: 'block', marginBottom: 2 }}>{t('st_qty')}</span>
                      <input
                        type="number"
                        min={0}
                        value={it.qty ?? ''}
                        onChange={e =>
                          updateCabinetItem(it.id, {
                            qty: e.target.value === '' ? null : Math.max(0, Number(e.target.value)),
                          })
                        }
                        style={{ minHeight: 36, padding: '5px 8px' }}
                      />
                    </div>

                    <div>
                      {isLiquid ? (
                        <>
                          <span className="eyebrow" style={{ display: 'block', marginBottom: 2 }}>{t('st_opened')}</span>
                          <input
                            type="date"
                            value={it.opened || ''}
                            onChange={e => updateCabinetItem(it.id, { opened: e.target.value || undefined })}
                            style={{ minHeight: 36, padding: '5px 8px' }}
                          />
                        </>
                      ) : (
                        <div className="small muted">
                          {dos != null ? `${t('st_days')} ${dos} ${t('days')}` : '—'}
                        </div>
                      )}
                    </div>

                    <div>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => {
                          removeCabinetItem(it.id);
                          toast(t('removed'));
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="two" style={{ marginTop: 16 }}>
            <div className="callout red small">{t('st_dispose')}</div>
            <div className="callout amber small">{t('st_liquid')}</div>
          </div>
        </div>
      )}

      {/* Family Profile Add/Edit Modal */}
      {profModal && (
        <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setProfModal(null)}>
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
              <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>
                {profModal.id ? t('edit') : t('f_add')}
              </h2>
              <button
                className="btn ghost sm"
                style={{ marginLeft: 'auto', padding: 6 }}
                onClick={() => setProfModal(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '16px 22px 24px' }}>
              <div className="cols">
                <div>
                  <label className="f">{t('f_who')}</label>
                  <select
                    value={profModal.who || 'me'}
                    onChange={e => setProfModal(p => ({ ...p, who: e.target.value as WhoKey }))}
                  >
                    {WHO_LIST.map(w => (
                      <option key={w} value={w}>
                        {t('who_' + w)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="f">{t('f_name')}</label>
                  <input
                    type="text"
                    value={profModal.name || ''}
                    onChange={e => setProfModal(p => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Ammi"
                  />
                </div>
              </div>

              <div className="cols">
                <div>
                  <label className="f">{t('f_age')}</label>
                  <select
                    value={profModal.age || 'adult'}
                    onChange={e => setProfModal(p => ({ ...p, age: e.target.value as AgeBand }))}
                  >
                    {AGE_OPTS.map(a => (
                      <option key={a} value={a}>
                        {t('age_' + a)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="f">{t('f_sex')}</label>
                  <select
                    value={profModal.sex || 'f'}
                    onChange={e => setProfModal(p => ({ ...p, sex: e.target.value as 'f' | 'm' }))}
                  >
                    <option value="f">{t('f_sex_f')}</option>
                    <option value="m">{t('f_sex_m')}</option>
                  </select>
                </div>
              </div>

              {profModal.sex === 'f' && (
                <div className="row" style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className={`chip ${profModal.pregnant ? 'on' : ''}`}
                    onClick={() => setProfModal(p => ({ ...p, pregnant: !p?.pregnant }))}
                  >
                    <Heart size={14} /> {t('f_preg')}
                  </button>
                  <button
                    type="button"
                    className={`chip ${profModal.lactating ? 'on' : ''}`}
                    onClick={() => setProfModal(p => ({ ...p, lactating: !p?.lactating }))}
                  >
                    <Baby size={14} /> {t('f_lact')}
                  </button>
                </div>
              )}

              <label className="f">{t('f_allergies')}</label>
              <div className="chips">
                {ALLERGY_OPTS.map(al => {
                  const on = (profModal.allergies || []).includes(al);
                  return (
                    <button
                      key={al}
                      type="button"
                      className={`chip ${on ? 'coral on' : ''}`}
                      onClick={() =>
                        setProfModal(p => {
                          const cur = p?.allergies || [];
                          return {
                            ...p,
                            allergies: cur.includes(al) ? cur.filter(x => x !== al) : [...cur, al],
                          };
                        })
                      }
                    >
                      {t('al_' + al)}
                    </button>
                  );
                })}
              </div>

              <label className="f">{t('f_conditions')}</label>
              <div className="chips">
                {COND_OPTS.map(cd => {
                  const on = (profModal.conditions || []).includes(cd);
                  return (
                    <button
                      key={cd}
                      type="button"
                      className={`chip ${on ? 'red on' : ''}`}
                      onClick={() =>
                        setProfModal(p => {
                          const cur = p?.conditions || [];
                          return {
                            ...p,
                            conditions: cur.includes(cd) ? cur.filter(x => x !== cd) : [...cur, cd],
                          };
                        })
                      }
                    >
                      {t('cd_' + cd)}
                    </button>
                  );
                })}
              </div>

              <label className="f">{t('f_notes')}</label>
              <textarea
                rows={2}
                value={profModal.notes || ''}
                onChange={e => setProfModal(p => ({ ...p, notes: e.target.value }))}
              />

              <div className="row" style={{ marginTop: 16 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    if (!profModal.name?.trim()) {
                      toast(t('f_name_req'), 'bad');
                      return;
                    }
                    saveFamilyProfile({
                      id: profModal.id,
                      who: profModal.who || 'me',
                      name: profModal.name.trim(),
                      age: profModal.age || 'adult',
                      sex: profModal.sex || 'f',
                      pregnant: Boolean(profModal.pregnant && profModal.sex === 'f'),
                      lactating: Boolean(profModal.lactating && profModal.sex === 'f'),
                      allergies: profModal.allergies || [],
                      conditions: profModal.conditions || [],
                      notes: profModal.notes || '',
                    });
                    toast(t('f_saved'), 'ok');
                    setProfModal(null);
                  }}
                >
                  <Check size={16} /> {t('save')}
                </button>
                <button type="button" className="btn ghost" onClick={() => setProfModal(null)}>
                  {t('cancel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Check-a-medicine against Family Profile Modal */}
      {checkProf && (
        <div className="modal-scrim" onClick={e => e.target === e.currentTarget && setCheckProf(null)}>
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
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {t('f_check')} · {checkProf.name}
              </h2>
              <button
                className="btn ghost sm"
                style={{ marginLeft: 'auto', padding: 6 }}
                onClick={() => setCheckProf(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '16px 22px 24px' }}>
              <p className="small muted" style={{ margin: '0 0 10px' }}>
                {t('f_check_lead')}
              </p>
              <select value={checkMolId} onChange={e => setCheckMolId(e.target.value)}>
                {molecules.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.en} ({m.ur})
                  </option>
                ))}
              </select>

              <div style={{ marginTop: 14 }}>
                {(() => {
                  const res = profileAlerts(checkProf, checkMolId, molMap, lang);
                  if (!res.length) {
                    return (
                      <div className="callout mint small">
                        <CheckCircle2 size={15} style={{ display: 'inline', marginRight: 6 }} />
                        {t('f_fits')}
                      </div>
                    );
                  }
                  return res.map((a, idx) => (
                    <div key={idx} className={`callout ${a.sev === 'high' ? 'red' : 'amber'} small`} style={{ marginBottom: 8 }}>
                      <b>{t('sev_' + a.sev)}:</b> {a.msg}
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CabinetPage() {
  return (
    <Suspense fallback={<div className="empty">Loading cabinet…</div>}>
      <CabinetContent />
    </Suspense>
  );
}
