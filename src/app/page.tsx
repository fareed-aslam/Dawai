'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Layers,
  Play,
  Sparkles,
  Tag,
  TrendingDown,
  Upload,
} from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { localizedName } from '@/i18n';
import { biggestPriceGap } from '@/lib/domain';
import { POPULAR, TC_LIST } from '@/lib/utils';
import { SearchBox } from '@/components/SearchBox';
import { TcIcon } from '@/components/TcIcon';

export default function HomePage() {
  const {
    lang,
    t,
    molecules,
    molMap,
    brands,
    recent,
    pushRecent,
    clearRecent,
    tourDone,
    dismissTour,
    setTourOpen,
    drap,
  } = useDawai();
  const router = useRouter();

  const gap = useMemo(() => biggestPriceGap(molecules, brands), [molecules, brands]);

  return (
    <div>
      <div className="hero">
        <div className="eyebrow">{t('hero_eyebrow')}</div>
        <h1>
          {t('hero_a')} <em>{t('hero_b')}</em>
        </h1>
        <p className="lead">{t('hero_sub')}</p>

        <SearchBox variant="hero" />

        {recent.length > 0 && (
          <div className="hrow">
            <span className="lbl">{t('recent')}</span>
            <div className="chips">
              {recent.map((r, i) => (
                <button
                  key={`${r.label}-${i}`}
                  type="button"
                  className="chip rec"
                  onClick={() => {
                    pushRecent(r.label, r.mol, r.brand);
                    router.push(
                      `/molecule/${r.mol}${r.brand ? `?ref=${encodeURIComponent(r.brand)}` : ''}`
                    );
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button type="button" className="btn ghost sm" onClick={clearRecent}>
              {t('clear')}
            </button>
          </div>
        )}

        <div className="hrow">
          <span className="lbl">{t('popular')}</span>
          <div className="chips">
            {POPULAR.filter(id => molMap[id]).map(id => (
              <button
                key={id}
                type="button"
                className="chip"
                onClick={() => {
                  pushRecent(molMap[id].en, id);
                  router.push(`/molecule/${id}`);
                }}
              >
                {localizedName(lang, molMap[id])}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dataset KPIs */}
      <div className="stats">
        <div className="stat">
          <Layers size={28} style={{ color: 'var(--mint)', flexShrink: 0 }} />
          <div>
            <div className="v">{molecules.length}</div>
            <div className="k">{t('stat_mol')}</div>
          </div>
        </div>
        <div className="stat">
          <Tag size={28} style={{ color: 'var(--mint)', flexShrink: 0 }} />
          <div>
            <div className="v">{brands.length}</div>
            <div className="k">{t('stat_brands')}</div>
          </div>
        </div>
        <div className="stat coral">
          <TrendingDown size={28} style={{ color: 'var(--coral)', flexShrink: 0 }} />
          <div>
            <div className="v">{gap.r.toFixed(1)}×</div>
            <div className="k">
              {t('stat_gap')} · {gap.m ? localizedName(lang, gap.m) : ''}
            </div>
          </div>
        </div>
      </div>

      {/* First-visit onboarding tour banner */}
      {!tourDone && (
        <div className="welcome">
          <Sparkles size={24} style={{ color: 'var(--mint-deep)', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <b>{t('welcome_h')}</b>
            <p className="small muted" style={{ margin: 0 }}>
              {t('welcome_p')}
            </p>
          </div>
          <button type="button" className="btn" onClick={() => setTourOpen(true)}>
            <Play size={16} /> {t('tour_start')}
          </button>
          <button type="button" className="btn ghost" onClick={dismissTour}>
            {t('tour_skip')}
          </button>
        </div>
      )}

      {/* Browse by therapeutic class */}
      <h3 className="h4" style={{ maxWidth: 1020, margin: '32px auto 0' }}>
        {t('browse_cls')}
      </h3>
      <div className="classes">
        {TC_LIST.map(tc => {
          const count = molecules.filter(m => m.tc === tc).length;
          return (
            <Link key={tc} href={`/class/${tc}`} className="cls">
              <span style={{ color: 'var(--mint)' }}>
                <TcIcon tc={tc} size={22} />
              </span>
              <span>
                <b>{t('tc_' + tc)}</b>
                <span>
                  {count} {t('cls_molecules')}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {/* How it works */}
      <div className="how">
        {[1, 2, 3].map(i => (
          <div key={i} className="card">
            <div className="n">{i}</div>
            <h3>{t('how' + i)}</h3>
            <p>{t('how' + i + 't')}</p>
          </div>
        ))}
      </div>

      {/* Illustrative dataset ribbon */}
      <div className="ribbon">
        <AlertTriangle size={20} style={{ color: 'var(--amber)', flexShrink: 0, marginTop: 2 }} />
        <div>
          <b>{t('ribbon_h')}</b> <span>{t('ribbon')}</span>{' '}
          {drap && drap.rows?.length > 0 && (
            <span className="pill blue" style={{ marginLeft: 6 }}>
              <Upload size={12} /> {t('data_badge')} {drap.asOf} · {drap.rows.length} {t('imported_rows')}
              {drap.molecules?.length ? ` · +${drap.molecules.length} ${t('csv_new_mols')}` : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
