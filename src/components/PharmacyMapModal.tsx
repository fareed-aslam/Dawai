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
