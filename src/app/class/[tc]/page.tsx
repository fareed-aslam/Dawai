'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { localizedName } from '@/i18n';
import { rs2, TC_LIST, unitLabel } from '@/lib/utils';
import { TcIcon } from '@/components/TcIcon';
import type { TherapeuticClass } from '@/types/dawai';

export default function ClassPage({ params }: { params: Promise<{ tc: string }> }) {
  const { tc } = use(params);
  const { molecules, brands, lang, t } = useDawai();

  const validTc = TC_LIST.includes(tc as TherapeuticClass) ? (tc as TherapeuticClass) : null;
  if (!validTc) {
    return (
      <div className="empty">
        <p>Therapeutic class not found.</p>
        <Link href="/" className="btn ghost" style={{ marginTop: 12 }}>
          <ArrowLeft size={16} /> {t('back')}
        </Link>
      </div>
    );
  }

  const mols = molecules.filter(m => m.tc === validTc);

  return (
    <div>
      <div className="phead">
        <div>
          <div className="eyebrow">{t('cls_title')}</div>
          <h2>
            <span style={{ color: 'var(--mint)' }}>
              <TcIcon tc={validTc} size={24} />
            </span>
            {t('tc_' + validTc)}
          </h2>
          <p>{t('cls_lead')}</p>
        </div>
        <div className="acts">
          <Link className="btn ghost" href="/">
            <ArrowLeft size={16} /> {t('back')}
          </Link>
        </div>
      </div>

      <div className="mgrid">
        {mols.map(m => {
          const bs = brands.filter(b => b.mol === m.id);
          const cheapest = [...bs].sort((a, b) => a.unit - b.unit)[0];
          return (
            <Link key={m.id} href={`/molecule/${m.id}`} className="mcard">
              <h3>{m.en}</h3>
              <div className="ur">{m.ur}</div>
              <div className="small muted">{m.cls}</div>
              <div className="small" style={{ marginTop: 6 }}>
                {localizedName(lang, m.uses)}
              </div>
              <div className="meta">
                <span className="pill">
                  {bs.length} {t('m_brands')}
                </span>
                {cheapest && (
                  <span className="pill mint">
                    {t('cls_from')} {rs2(cheapest.unit)} / {unitLabel(cheapest, lang)}
                  </span>
                )}
                {m.abx && m.aware && (
                  <span className={`aware ${m.aware}`}>{t('aware_' + m.aware)}</span>
                )}
                {m.nti && <span className="pill red">NTI</span>}
                {m.imported && <span className="pill blue">{t('m_imported')}</span>}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
