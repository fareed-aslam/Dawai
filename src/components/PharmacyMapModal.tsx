'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, MapPin, Navigation, Phone, Clock, X } from 'lucide-react';
import { useDawai } from '@/context/DawaiContext';
import { CITY_CENTERS, distanceKm, matchPharmacyLocation, PHARMACIES } from '@/data/pharmacies';
import { rs } from '@/lib/utils';
import type { Molecule, PharmacyLocation, PriceObservation } from '@/types/dawai';

interface EnrichedPharmacy {
  loc: PharmacyLocation;
  obs: PriceObservation[];
  avgPrice?: number;
  mrp?: number;
  distKm?: number;
}

export function PharmacyMapModal({
  open,
  onClose,
  molecule,
}: {
  open: boolean;
  onClose: () => void;
  molecule: Molecule;
}) {
  const { allPrices, brMap, t, toast } = useDawai();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<import('leaflet').Map | null>(null);

  const [city, setCity] = useState<string>('Pakistan');
  const [obsOnly, setObsOnly] = useState(true);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const molObs = useMemo(
    () =>
      allPrices.filter(
        r => brMap[r.brand]?.mol === molecule.id && r.status !== 'rejected'
      ),
    [allPrices, brMap, molecule.id]
  );

  const items: EnrichedPharmacy[] = useMemo(() => {
    const map = new Map<string, EnrichedPharmacy>();

    // Start with pharmacies from observations for this molecule
    molObs.forEach(obs => {
      const loc = matchPharmacyLocation(obs.pharmacy, obs.city);
      if (!loc) return;
      const existing = map.get(loc.id);
      if (existing) {
        existing.obs.push(obs);
      } else {
        map.set(loc.id, { loc, obs: [obs] });
      }
    });

    // If not obsOnly (or no observations exist), include all Pakistani pharmacies in directory
    if (!obsOnly || map.size === 0) {
      PHARMACIES.forEach(loc => {
        if (!map.has(loc.id)) {
          map.set(loc.id, { loc, obs: [] });
        }
      });
    }

    let list = [...map.values()].map(entry => {
      if (entry.obs.length) {
        const sum = entry.obs.reduce((s, r) => s + r.price, 0);
        entry.avgPrice = sum / entry.obs.length;
        entry.mrp = brMap[entry.obs[0].brand]?.mrp;
      }
      if (userPos) {
        entry.distKm = distanceKm(userPos.lat, userPos.lng, entry.loc.lat, entry.loc.lng);
      }
      return entry;
    });

    if (city !== 'Pakistan') {
      list = list.filter(x => x.loc.city.toLowerCase() === city.toLowerCase());
    }

    return list.sort((a, b) => {
      if (a.distKm != null && b.distKm != null) return a.distKm - b.distKm;
      return b.obs.length - a.obs.length;
    });
  }, [brMap, city, molObs, obsOnly, userPos]);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      toast(t('map_no_geo'), 'bad');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setCity('Pakistan');
        setLocating(false);
        toast('Location detected — sorted pharmacies by distance', 'ok');
      },
      () => {
        setLocating(false);
        toast(t('map_no_geo'));
      },
      { timeout: 8000 }
    );
  };

  // Mount & update Leaflet map dynamically on the client
  useEffect(() => {
    if (!open || !mapContainerRef.current) return;
    let active = true;

    async function renderMap() {
      const L = (await import('leaflet')).default;
      if (!active || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const center = userPos
        ? { lat: userPos.lat, lng: userPos.lng, zoom: 11 }
        : CITY_CENTERS[city] || CITY_CENTERS.Pakistan;

      const map = L.map(mapContainerRef.current, {
        center: [center.lat, center.lng],
        zoom: center.zoom,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      if (userPos) {
        L.circleMarker([userPos.lat, userPos.lng], {
          radius: 9,
          fillColor: '#2c6fcf',
          color: '#ffffff',
          weight: 3,
          fillOpacity: 1,
        })
          .addTo(map)
          .bindPopup('<b>Your location</b>');
      }

      const bounds: [number, number][] = [];
      items.forEach(({ loc, obs, avgPrice, mrp }) => {
        bounds.push([loc.lat, loc.lng]);
        const hasPrice = obs.length > 0 && avgPrice != null;
        const overMrp = hasPrice && mrp != null && avgPrice > mrp;
        const marker = L.circleMarker([loc.lat, loc.lng], {
          radius: hasPrice ? 10 : 7,
          fillColor: !hasPrice ? '#5f7a75' : overMrp ? '#e4603d' : '#0f9d8a',
          color: '#ffffff',
          weight: 2.5,
          fillOpacity: 0.95,
        }).addTo(map);

        const obsLines = obs
          .slice(0, 3)
          .map(o => {
            const b = brMap[o.brand];
            return `<div style="margin-top:4px;font-size:12px"><b>${b?.name || o.brand}</b>: Rs ${o.price} <span style="color:#5f7a75">(${o.date})</span></div>`;
          })
          .join('');

        marker.bindPopup(
          `<div style="min-width:180px">
            <div style="font-weight:800;font-size:14px;color:#0e2b27">${loc.name}</div>
            <div style="font-size:12px;color:#5f7a75">${loc.address}</div>
            <div style="font-size:11px;margin-top:3px">${loc.hours} · ${loc.phone}</div>
            ${obsLines || '<div style="margin-top:4px;font-size:12px;color:#5f7a75">No price log for this molecule yet</div>'}
          </div>`
        );
      });

      if (!userPos && city === 'Pakistan' && bounds.length > 1) {
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
      }

      mapInstanceRef.current = map;
      setTimeout(() => map.invalidateSize(), 120);
    }

    renderMap();

    return () => {
      active = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [open, items, city, userPos, brMap]);

  if (!open) return null;

  return (
    <div className="modal-scrim" onClick={e => e.target === e.currentTarget && onClose()}>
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
            zIndex: 10,
          }}
        >
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={20} style={{ color: 'var(--mint)' }} /> {t('map_title')} · {molecule.en}
          </h2>
          <button className="btn ghost sm" style={{ marginLeft: 'auto', padding: 6 }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '14px 22px 22px' }}>
          <p className="small muted" style={{ margin: '0 0 12px' }}>
            {t('map_lead')}
          </p>

          <div className="row" style={{ marginBottom: 12, justifyContent: 'space-between' }}>
            <div className="row">
              <button className="btn sm" onClick={handleLocate} disabled={locating}>
                <LocateFixed size={15} /> {locating ? 'Locating…' : t('map_locate')}
              </button>
              <select
                value={city}
                onChange={e => {
                  setUserPos(null);
                  setCity(e.target.value);
                }}
                style={{ width: 'auto', minHeight: 36, padding: '6px 10px' }}
                aria-label={t('map_city')}
              >
                {Object.keys(CITY_CENTERS).map(c => (
                  <option key={c} value={c}>
                    {c === 'Pakistan' ? t('map_all_pk') : c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className={`chip ${obsOnly ? 'on' : ''}`}
              onClick={() => setObsOnly(v => !v)}
            >
              {t('map_obs_only')} ({molObs.length})
            </button>
          </div>

          <div
            ref={mapContainerRef}
            style={{
              height: 340,
              width: '100%',
              borderRadius: 14,
              border: '1px solid var(--line)',
              overflow: 'hidden',
              marginBottom: 14,
              zIndex: 1,
            }}
          />

          <div className="legend" style={{ marginBottom: 12 }}>
            <span>
              <i style={{ background: 'var(--mint)' }} /> {t('sp_below')}
            </span>
            <span>
              <i style={{ background: 'var(--coral)' }} /> {t('sp_above')}
            </span>
            <span>
              <i style={{ background: 'var(--muted)' }} /> Directory pharmacy
            </span>
          </div>

          <div style={{ display: 'grid', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
            {items.map(({ loc, obs, avgPrice, mrp, distKm }) => (
              <div
                key={loc.id}
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 12,
                  padding: '10px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                  background: '#fff',
                }}
              >
                <div>
                  <div className="row" style={{ gap: 6 }}>
                    <b>{loc.name}</b>
                    <span className="pill">{loc.city}</span>
                    {loc.verified24h && <span className="pill mint">24h</span>}
                    {distKm != null && (
                      <span className="pill blue">
                        <Navigation size={11} /> {distKm.toFixed(1)} km {t('map_dist')}
                      </span>
                    )}
                  </div>
                  <div className="small muted">{loc.address}</div>
                  <div className="small muted" style={{ display: 'flex', gap: 12, marginTop: 2 }}>
                    <span>
                      <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                      {loc.hours}
                    </span>
                    <span>
                      <Phone size={12} style={{ display: 'inline', marginRight: 4 }} />
                      {loc.phone}
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  {avgPrice != null ? (
                    <>
                      <div style={{ fontWeight: 800, color: mrp && avgPrice > mrp ? 'var(--coral-deep)' : 'var(--mint-ink)' }}>
                        {rs(avgPrice)} avg
                      </div>
                      <div className="small muted">{obs.length} log(s)</div>
                    </>
                  ) : (
                    <span className="small muted">No log yet</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
