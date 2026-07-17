import baseI18n from '@/data/seed/i18n-base.json';
import type { BilingualText, Lang } from '@/types/dawai';

export interface LangMeta {
  code: Lang;
  label: string;
  native: string;
  rtl: boolean;
  short: string;
}

export const LANGS: LangMeta[] = [
  { code: 'en', label: 'English', native: 'English', rtl: false, short: 'EN' },
  { code: 'ur', label: 'Urdu', native: 'اردو', rtl: true, short: 'اردو' },
  { code: 'sd', label: 'Sindhi', native: 'سنڌي', rtl: true, short: 'سنڌي' },
  { code: 'ps', label: 'Pashto', native: 'پښتو', rtl: true, short: 'پښتو' },
];

export const isRtl = (lang: Lang) => lang !== 'en';

// Extra keys for the 8 implemented student extensions
const EXTRA_EN: Record<string, string> = {
  m_quality: 'Bioequivalence & quality',
  m_quality_col: 'Quality / BE',
  m_be_only: 'BE / WHO-PQ only',
  map_title: 'Nearby pharmacies & observed prices',
  map_lead: 'OpenStreetMap pharmacy locator filtered to shops with price observations for this molecule.',
  map_locate: 'Use my location',
  map_city: 'Jump to city',
  map_all_pk: 'All Pakistan',
  map_obs_only: 'With price logs only',
  map_dist: 'away',
  map_no_geo: 'Location permission denied — showing city pharmacies.',
  crowd_title: 'Community price sync & moderation',
  crowd_lead: 'Sign in with OTP to submit verified community prices. Outliers are flagged automatically using MAD (Median Absolute Deviation).',
  crowd_signin: 'OTP Sign-in',
  crowd_signed_in: 'Signed in as',
  crowd_signout: 'Sign out',
  crowd_id_ph: 'Phone (03xx-xxxxxxx) or email',
  crowd_send_otp: 'Send OTP',
  crowd_verify: 'Verify OTP',
  crowd_sync_btn: 'Sync community prices',
  crowd_mod_queue: 'Moderation queue',
  crowd_approve: 'Approve',
  crowd_reject: 'Reject',
  crowd_outlier: 'MAD Outlier flagged',
  crowd_verified: 'Community verified',
  crowd_pending: 'Pending review',
  ocr_title: 'Scan prescription (OCR)',
  ocr_lead: 'Upload or photograph a prescription. Tesseract.js reads English & Urdu text and fuzzy-matches brands/molecules into the prescription form.',
  ocr_upload: 'Choose prescription photo',
  ocr_sample: 'Try sample prescription',
  ocr_running: 'Running Tesseract OCR…',
  ocr_detected: 'Matched medicines',
  ocr_apply: 'Fill prescription form',
  ocr_raw: 'Recognised text',
  ocr_lang_mode: 'OCR engine language',
  pwa_title: 'Installable PWA & background reminders',
  pwa_lead: 'Service Worker caches the app for offline use and handles background notification triggers.',
  pwa_install: 'Install Dawai app',
  pwa_sw_active: 'Service Worker active · offline ready',
  pwa_sw_inactive: 'Registering Service Worker…',
  sc_zxing: 'Camera scanning powered by ZXing-js fallback (works on Firefox, Safari & Chrome).',
  csv_new_mol_note: 'Supports brand-new molecules! Optional columns: molecule_ur, tc, class, uses, uses_ur, counsel, gtin.',
  csv_new_mols: 'new molecules',
  ab_done_ext: 'Implemented FYP Extensions (8/8)',
};

const EXTRA_UR: Record<string, string> = {
  m_quality: 'معیار اور بائیو ایکوئیولنس',
  m_quality_col: 'معیار / BE',
  m_be_only: 'صرف BE / WHO-PQ',
  map_title: 'قریبی فارمیسیاں اور دیکھی گئی قیمتیں',
  map_lead: 'اوپن اسٹریٹ میپ پر ان فارمیسیوں کا محل وقوع جہاں اس دوا کی قیمت درج ہے۔',
  map_locate: 'میرا مقام استعمال کریں',
  map_city: 'شہر منتخب کریں',
  map_all_pk: 'پورا پاکستان',
  map_obs_only: 'صرف قیمت والی فارمیسیاں',
  map_dist: 'دور',
  map_no_geo: 'مقام کی اجازت نہیں ملی — شہر کی فارمیسیاں دکھائی جا رہی ہیں۔',
  crowd_title: 'کمیونٹی قیمت سنک اور ماڈریشن',
  crowd_lead: 'تصدیق شدہ کمیونٹی قیمتیں بھیجنے کے لیے OTP سے سائن ان کریں۔ غیر معمولی قیمتیں MAD الگورتھم سے خودکار الگ ہو جاتی ہیں۔',
  crowd_signin: 'OTP سائن ان',
  crowd_signed_in: 'سائن ان بطور',
  crowd_signout: 'سائن آؤٹ',
  crowd_id_ph: 'فون (03xx-xxxxxxx) یا ای میل',
  crowd_send_otp: 'OTP بھیجیں',
  crowd_verify: 'OTP تصدیق کریں',
  crowd_sync_btn: 'کمیونٹی قیمتیں سنک کریں',
  crowd_mod_queue: 'ماڈریشن قطار',
  crowd_approve: 'منظور',
  crowd_reject: 'مسترد',
  crowd_outlier: 'MAD غیر معمولی قیمت',
  crowd_verified: 'کمیونٹی تصدیق شدہ',
  crowd_pending: 'جائزہ زیر التواء',
  ocr_title: 'نسخے کی تصویر اسکین کریں (OCR)',
  ocr_lead: 'نسخے کی تصویر اپ لوڈ کریں۔ Tesseract.js متن پڑھ کر دوائیں شناخت کرے گا اور نسخہ فارم بھر دے گا۔',
  ocr_upload: 'نسخے کی تصویر چنیں',
  ocr_sample: 'نمونہ نسخہ آزمائیں',
  ocr_running: 'OCR متن پڑھا جا رہا ہے…',
  ocr_detected: 'شناخت شدہ دوائیں',
  ocr_apply: 'نسخہ فارم میں بھریں',
  ocr_raw: 'پڑھا گیا متن',
  ocr_lang_mode: 'OCR زبان',
  pwa_title: 'انسٹال ایبل PWA اور بیک گراؤنڈ یاد دہانیاں',
  pwa_lead: 'سروس ورکر ایپ کو آف لائن چلاتا ہے اور بیک گراؤنڈ میں یاد دہانی نوٹیفکیشن بھیجتا ہے۔',
  pwa_install: 'دوائی ایپ انسٹال کریں',
  pwa_sw_active: 'سروس ورکر فعال · آف لائن تیار',
  pwa_sw_inactive: 'سروس ورکر رجسٹر ہو رہا ہے…',
  sc_zxing: 'کیمرہ اسکینر ZXing-js کے ساتھ فعال ہے (فائر فاکس، سفاری اور کروم سب پر)۔',
  csv_new_mol_note: 'نئے مالیکیولز بھی شامل کیے جا سکتے ہیں! اختیاری کالم: molecule_ur, tc, class, uses, uses_ur, counsel, gtin۔',
  csv_new_mols: 'نئے مالیکیولز',
  ab_done_ext: 'مکمل شدہ FYP فیچرز (8/8)',
};

// Sindhi (سنڌي) dictionary covering shell, landing, molecule, cabinet, rx, reminders, safety, settings, about
const SD_DICT: Record<string, string> = {
  tagline: 'جينرڪ دوائن جي ڳولا · قيمت جو مقابلو',
  nav_search: 'ڳولا', nav_cabinet: 'منهنجون دوائون', nav_rx: 'نسخا', nav_reminders: 'ياددهانيون', nav_safety: 'حفاظت', nav_about: 'بابت',
  nav_cabinet_s: 'دوائون', nav_rx_s: 'نسخا', nav_reminders_s: 'ياددهاني',
  nav_settings: 'سيٽنگون', inbox: 'اطلاع', back: 'واپس', delete: 'ختم ڪريو', edit: 'تبديل', none: 'ڪجهه به نه', today: 'اڄ', days: 'ڏينهن',
  hero_eyebrow: 'جينرڪ دوائن جي ڳولا · پاڪستان', hero_a: 'ساڳيو فارمولو.', hero_b: 'تمام گهٽ قيمت ۾.',
  hero_sub: 'ڪنهن به برانڊ (Panadol)، مالیکیول (metformin) يا مسئلي (بخار، بلڊ پريشر) جو نالو لکو. في گوري قيمت موجب سڀ متبادل ڏسو.',
  search_ph: 'برانڊ، مالیکیول يا بيماري ڳوليو…', scan: 'اسڪين', recent: 'تازا', clear: 'صاف ڪريو', popular: 'مشهور مالیکیول',
  stat_mol: 'مالیکیول ڊيٽاسيٽ ۾', stat_brands: 'برانڊ ۽ قيمتون', stat_gap: 'ساڳئي طاقت ۾ وڏو قيمت فرق',
  how1: 'برانڊ پٺيان مالیکیول سڃاڻو', how1t: 'هر برانڊ هڪ ئي سالٽ (مالیکیول) جو نالو آهي. دوائي سڀ متبادل هڪ ئي صفحي تي ڏيکاري ٿي.',
