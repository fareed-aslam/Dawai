import type { PharmacyLocation } from '@/types/dawai';

/**
 * Illustrative Pakistani pharmacy coordinates matching SEED_LOG_ROWS and major cities.
 * Used by the Leaflet Pharmacy Locator map (findNearbyPharmacies).
 */
export const PHARMACIES: PharmacyLocation[] = [
  // Lahore
  {
    id: 'servaid-lhr-gulberg',
    name: 'Servaid Pharmacy',
    city: 'Lahore',
    address: 'Main Boulevard, Gulberg III, Lahore',
    lat: 31.5105,
    lng: 74.3492,
    hours: '24 Hours',
    phone: '042-111-737-824',
    verified24h: true,
  },
  {
    id: 'fazaldin-lhr-mall',
    name: 'Fazal Din',
    city: 'Lahore',
    address: 'Mall Road, near Charing Cross, Lahore',
    lat: 31.5582,
    lng: 74.3264,
    hours: '08:00 – 23:30',
    phone: '042-3636-1020',
  },
  {
    id: 'clinix-lhr-dha',
    name: 'Clinix Pharmacy',
    city: 'Lahore',
    address: 'Y-Block Commercial, DHA Phase 3, Lahore',
    lat: 31.4728,
    lng: 74.3765,
    hours: '24 Hours',
    phone: '042-3574-2211',
    verified24h: true,
  },
  // Islamabad
  {
    id: 'dwatson-isb-f6',
    name: 'D. Watson',
    city: 'Islamabad',
    address: 'Super Market, F-6 Markaz, Islamabad',
    lat: 33.7297,
    lng: 73.0752,
    hours: '09:00 – 23:00',
    phone: '051-282-7001',
  },
  {
    id: 'dwatson-isb-blue',
    name: 'D. Watson Blue Area',
    city: 'Islamabad',
    address: 'Jinnah Avenue, Blue Area, Islamabad',
    lat: 33.7114,
    lng: 73.0631,
    hours: '24 Hours',
    phone: '051-227-6001',
    verified24h: true,
  },
  // Rawalpindi
  {
    id: 'shaheen-rwp-saddar',
    name: 'Shaheen Chemist',
    city: 'Rawalpindi',
    address: 'Bank Road, Saddar, Rawalpindi',
    lat: 33.5973,
    lng: 73.0518,
    hours: '08:30 – 23:30',
    phone: '051-556-4812',
  },
  // Karachi
  {
    id: 'time-medicos-khi',
    name: 'Time Medicos',
    city: 'Karachi',
    address: 'Stadium Road, near Aga Khan Hospital, Karachi',
    lat: 24.8921,
    lng: 67.0747,
    hours: '24 Hours',
    phone: '021-3493-2278',
    verified24h: true,
  },
  {
    id: 'clinix-khi-clifton',
    name: 'Clinix',
    city: 'Karachi',
    address: 'Block 4, Clifton, Karachi',
    lat: 24.8138,
    lng: 67.0305,
    hours: '09:00 – 23:00',
    phone: '021-3583-4012',
  },
  {
    id: 'dvago-khi-pechs',
    name: 'DVAGO Pharmacy',
    city: 'Karachi',
    address: 'Tariq Road, PECHS Block 2, Karachi',
    lat: 24.8719,
    lng: 67.0593,
    hours: '24 Hours',
    phone: '021-111-138-246',
    verified24h: true,
  },
  // Peshawar
  {
    id: 'medicare-psh-univ',
    name: 'Medicare Pharmacy',
    city: 'Peshawar',
    address: 'University Road, near KTH, Peshawar',
    lat: 34.0007,
    lng: 71.4918,
    hours: '24 Hours',
    phone: '091-584-2190',
    verified24h: true,
  },
  // Faisalabad
  {
    id: 'alkhidmat-fsd',
    name: 'Al-Khidmat Pharmacy',
    city: 'Faisalabad',
    address: 'Susan Road, Madina Town, Faisalabad',
    lat: 31.4227,
    lng: 73.1168,
    hours: '08:00 – 23:00',
    phone: '041-871-4420',
  },
  // Multan
  {
    id: 'shifa-mux',
    name: 'Shifa Pharmacy',
    city: 'Multan',
    address: 'Nishtar Road, near Nishtar Hospital, Multan',
    lat: 30.2007,
    lng: 71.4457,
    hours: '24 Hours',
    phone: '061-454-1122',
    verified24h: true,
  },
  // Hyderabad
  {
    id: 'tabba-hyd',
    name: 'Sindh Medical Store',
    city: 'Hyderabad',
    address: 'Autobhan Road, Latifabad, Hyderabad',
    lat: 25.3792,
    lng: 68.3474,
    hours: '09:00 – 23:00',
    phone: '022-386-1904',
  },
  // Quetta
  {
    id: 'bolan-qta',
    name: 'Bolan Chemist',
    city: 'Quetta',
    address: 'Jinnah Road, Quetta',
    lat: 30.1945,
    lng: 67.0117,
    hours: '09:00 – 22:30',
    phone: '081-282-3310',
  },
];

export const CITY_CENTERS: Record<string, { lat: number; lng: number; zoom: number }> = {
  Pakistan: { lat: 30.3753, lng: 69.3451, zoom: 5 },
  Lahore: { lat: 31.5204, lng: 74.3587, zoom: 12 },
  Karachi: { lat: 24.8607, lng: 67.0011, zoom: 12 },
  Islamabad: { lat: 33.7077, lng: 73.0498, zoom: 12 },
  Rawalpindi: { lat: 33.5973, lng: 73.0518, zoom: 13 },
  Peshawar: { lat: 34.0151, lng: 71.5249, zoom: 12 },
  Faisalabad: { lat: 31.4187, lng: 73.0791, zoom: 12 },
  Multan: { lat: 30.1978, lng: 71.4697, zoom: 12 },
  Hyderabad: { lat: 25.396, lng: 68.3578, zoom: 12 },
  Quetta: { lat: 30.1798, lng: 66.975, zoom: 12 },
};

/** Haversine distance in km */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function matchPharmacyLocation(pharmacyName: string, city: string): PharmacyLocation | undefined {
  const n = pharmacyName.trim().toLowerCase();
  const c = city.trim().toLowerCase();
  const exact = PHARMACIES.find(
    p => p.name.toLowerCase() === n && (!c || p.city.toLowerCase() === c)
  );
  if (exact) return exact;
  const partial = PHARMACIES.find(
    p => (p.name.toLowerCase().includes(n) || n.includes(p.name.toLowerCase())) && (!c || p.city.toLowerCase() === c)
  );
  if (partial) return partial;
  // Fallback to city center jittered slightly if pharmacy is newly user-entered
  const cc = Object.entries(CITY_CENTERS).find(([k]) => k.toLowerCase() === c);
  if (cc) {
    return {
      id: `custom-${n}-${c}`,
      name: pharmacyName,
      city: cc[0],
      address: `${pharmacyName}, ${cc[0]}`,
      lat: cc[1].lat,
      lng: cc[1].lng,
      hours: 'Community reported',
      phone: '—',
    };
  }
  return undefined;
}
