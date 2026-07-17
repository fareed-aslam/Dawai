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
  how2: 'في گوري قيمت جو مقابلو ڪريو', how2t: 'پيڪ جي قيمت اصل خرچ لڪائي ٿي. اسان في يونٽ قيمت ڪڍي بچت ڏيکاريون ٿا.',
  how3: 'محفوظ طريقي سان بدلايو', how3t: 'دوائن جو باهمي اثر، خانداني پروفائل الرٽ، جعلي دوا جي چڪاس — سنڌي، اردو، پشتو ۽ انگريزي ۾.',
  ribbon_h: 'مثالي ڊيٽاسيٽ.', ribbon: 'قيمتون رڳو نمائش لاءِ آهن. عمل ڪرڻ کان اڳ DRAP لسٽ ۽ دٻي تي لکيل قيمت پڪي ڪريو.',
  browse_cls: 'علاج جي درجي موجب ڳوليو', welcome_h: 'نئون آهيو؟', welcome_p: 'ڳولا، ڪيبنٽ، نسخن ۽ اينٽي بايوٽڪ ڪورسز جو هڪ منٽ جو تعارف ڏسو.',
  tour_start: 'تعارف شروع ڪريو', tour_skip: 'بند ڪريو', data_badge: 'درآمد ٿيل ڊيٽا', imported_rows: 'قطارون',
  tc_pain: 'درد ۽ بخار', tc_abx: 'انفيڪشن', tc_diabetes: 'شوگر', tc_heart: 'دل ۽ بلڊ پريشر', tc_gut: 'معدو ۽ هاضمو',
  tc_allergy: 'الرجي ۽ ساهه', tc_supp: 'وٽامن ۽ معدنيات', tc_neuro: 'اعصاب ۽ موڊ', tc_other: 'ٻيا',
  cls_title: 'علاج جو درجو', cls_lead: 'هن درجي جا سڀ مالیکیول ۽ سڀ کان سستي في يونٽ قيمت.', cls_from: 'شروعات', cls_molecules: 'مالیکیول',
  m_used: 'استعمال', m_counsel: 'اهم هدايت', m_strength: 'طاقت', m_form: 'شڪل', all: 'سڀ', m_ref: 'بچت جو مقابلو',
  col_brand: 'برانڊ', col_sf: 'طاقت · شڪل', col_pack: 'پيڪ · قيمت', col_unit: 'في يونٽ', col_save: 'بچت', col_seen: 'فارميسين تي قيمت',
  orig: 'اصل برانڊ', cheapest: 'سڀ کان سستو', compare: 'مقابلو', add: 'شامل ڪريو', m_card: 'دوا ڪارڊ', print: 'پرنٽ', m_cmp: 'مقابلو',
  m_facts: 'مختصر معلومات', m_class: 'درجو', m_brands: 'برانڊ', m_quality: 'معيار ۽ بائيو ايڪوئولينس', m_quality_col: 'معيار / BE', m_be_only: 'رڳو BE / WHO-PQ',
  di_title: 'دوا بابت معلومات', di_se: 'عام ضمني اثرات', di_ci: 'احتياط ۽ منع', di_preg: 'حمل', di_lact: 'کير پيارڻ', di_store: 'محفوظ رکڻ', di_missed: 'خوراڪ وسري وڃي ته؟',
  m_log: 'فارميسي تي ڏٺل قيمت', log_price: 'ادا ڪيل قيمت (رپيا)', log_pharmacy: 'فارميسي', log_city: 'شهر', log_save: 'محفوظ ڪريو', nearby: 'ويجها فارميسيون',
  c_title: 'منهنجون دوائون', c_lead: 'گهر جي دوائن جي الماري: ماهوار خرچ، سستي متبادل سان بچت، دوائن جو اثر ۽ خانداني الرٽ.',
  c_demo: 'ڊيمو گهر لوڊ ڪريو', c_total: 'ماهوار خرچ', c_save: 'ممڪن ماهوار بچت', c_items: 'دوائون', c_people: 'ماڻهو',
  c_ocr: 'نسخي جي تصوير اسڪين ڪريو', c_clear: 'الماري خالي ڪريو', tab_cab: 'الماري', tab_family: 'خاندان', tab_stock: 'اسٽاڪ ۽ مياد',
  who_me: 'آئون', who_ammi: 'امان', who_abbu: 'ابا', who_child: 'ٻار', who_other: 'ٻيو',
  f_title: 'خانداني پروفائل', f_add: 'فرد شامل ڪريو', st_title: 'اسٽاڪ ۽ مياد',
  rx_title: 'نسخا', rx_new: 'نئون نسخو', tab_rx: 'نسخا', tab_abx: 'اينٽي بايوٽڪ ڪورس',
  ax_title: 'اينٽي بايوٽڪ حفاظت', r_title: 'ياددهانيون', r_today: 'اڄ جون خوراڪون',
  s_title: 'حفاظت', s_fake: 'جعلي دوا سڃاڻو', s_report: 'مشڪوڪ دوا جي رپورٽ',
  set_title: 'سيٽنگون ۽ ڊيٽا', set_lang: 'ٻولي', set_lang_s: 'ايپ جي ٻولي چونڊيو (انگريزي، اردو، سنڌي، پشتو).',
  ab_title: 'دوائي بابت', ab_done_ext: 'مڪمل ٿيل FYP فيچرز (8/8)',
  map_title: 'ويجها فارميسيون ۽ قيمتون', map_locate: 'منهنجو هنڌ ڏسو',
  crowd_title: 'ڪميونٽي قيمتون ۽ ماڊريشن', crowd_signin: 'OTP سائن ان',
  ocr_title: 'نسخو اسڪين ڪريو (OCR)', pwa_title: 'PWA ۽ بيڪ گرائونڊ ياددهانيون', pwa_install: 'ايپ انسٽال ڪريو',
  save: 'محفوظ', cancel: 'منسوخ', close: 'بند',
};

// Pashto (پښتو) dictionary covering shell, landing, molecule, cabinet, rx, reminders, safety, settings, about
const PS_DICT: Record<string, string> = {
  tagline: 'د جینرک درملو لټون · د بیو پرتله',
  nav_search: 'لټون', nav_cabinet: 'زما درمل', nav_rx: 'نسخې', nav_reminders: 'یادونې', nav_safety: 'خوندیتوب', nav_about: 'په اړه',
  nav_cabinet_s: 'درمل', nav_rx_s: 'نسخې', nav_reminders_s: 'یادونې',
  nav_settings: 'ترتیبات', inbox: 'خبرتیاوې', back: 'شاته', delete: 'ړنګول', edit: 'سمول', none: 'هیڅ', today: 'نن', days: 'ورځې',
  hero_eyebrow: 'د جینرک درملو لټون · پاکستان', hero_a: 'ورته فارمولا.', hero_b: 'په ډیره کمه بیه.',
  hero_sub: 'د برانډ (Panadol)، مالیکیول (metformin) یا ستونزې (تبه، د وینې فشار) نوم ولیکئ. هر بدیل د یوې ګولۍ د بیې له مخې وګورئ.',
  search_ph: 'برانډ، مالیکیول یا ناروغي ولټوئ…', scan: 'سکین', recent: 'وروستي', clear: 'پاکول', popular: 'مشهور مالیکیولونه',
  stat_mol: 'مالیکیولونه په ډیټاسیټ کې', stat_brands: 'برانډونه او بیې', stat_gap: 'په ورته طاقت کې د بیې ترټولو لوی توپیر',
  how1: 'د برانډ تر شا مالیکیول وپیژنئ', how1t: 'هر برانډ د یوې اصلي مادې (سالټ) پوښ دی. دوائي ټول بدیلونه په یوه پاڼه کې ښیي.',
  how2: 'د یوې ګولۍ بیه پرتله کړئ', how2t: 'د کڅوړې بیه اصلي لګښت پټوي. موږ د هر یونټ بیه حسابوو او سپما ښیو.',
  how3: 'په خوندي ډول بدل کړئ', how3t: 'د درملو متقابل اغیزې، د کورنۍ پروفایل خبرتیاوې، او د جعلي درملو چک — په پښتو، اردو، سندي او انګلیسي کې.',
  ribbon_h: 'نمونوي ډیټاسیټ.', ribbon: 'بیې یوازې د ښودنې لپاره دي. د عمل کولو دمخه د DRAP لیست او د پاکټ بیه تایید کړئ.',
  browse_cls: 'د درملنې له مخې وګورئ', welcome_h: 'دلته نوي یاست؟', welcome_p: 'د لټون، درملتون المارۍ، نسخو او انټي بیوټیک کورسونو یو دقیقه لارښود وګورئ.',
  tour_start: 'لارښود پیل کړئ', tour_skip: 'بندول', data_badge: 'وارد شوي معلومات', imported_rows: 'قطارونه',
  tc_pain: 'درد او تبه', tc_abx: 'انتانات', tc_diabetes: 'شکره', tc_heart: 'زړه او فشار', tc_gut: 'معده او هاضمه',
  tc_allergy: 'الرجي او سینه', tc_supp: 'ویټامینونه او منرالونه', tc_neuro: 'اعصاب او مزاج', tc_other: 'نور',
  cls_title: 'د درملنې ډله', cls_lead: 'په دې ډله کې ټول مالیکیولونه او ترټولو ارزانه بیه.', cls_from: 'له', cls_molecules: 'مالیکیولونه',
  m_used: 'د استعمال ځای', m_counsel: 'مهمه مشوره', m_strength: 'طاقت', m_form: 'بڼه', all: 'ټول', m_ref: 'سپما پرتله له',
  col_brand: 'برانډ', col_sf: 'طاقت · بڼه', col_pack: 'پیک · بیه', col_unit: 'فی یونټ', col_save: 'سپما', col_seen: 'په فارمسیو کې بیه',
  orig: 'اصلي برانډ', cheapest: 'ترټولو ارزانه', compare: 'پرتله', add: 'اضافه کړئ', m_card: 'د درملو کارت', print: 'چاپ', m_cmp: 'پرتله',
  m_facts: 'لنډ معلومات', m_class: 'ډله', m_brands: 'برانډونه', m_quality: 'کیفیت او بایو ایکوئیولنس', m_quality_col: 'کیفیت / BE', m_be_only: 'یوازې BE / WHO-PQ',
  di_title: 'د درملو معلومات', di_se: 'عام جانبي عوارض', di_ci: 'احتیاط او ممانعت', di_preg: 'امیندوارۍ', di_lact: 'شیدې ورکول', di_store: 'ساتنه', di_missed: 'خوراک هیر شو؟',
  m_log: 'په فارمسي کې لیدل شوې بیه', log_price: 'ورکړل شوې بیه (روپۍ)', log_pharmacy: 'فارمسي', log_city: 'ښار', log_save: 'ثبت کړئ', nearby: 'نږدې فارمسۍ',
  c_title: 'زما درمل', c_lead: 'د کورنۍ د درملو المارۍ: میاشتنی لګښت، د ارزانه بدیل سپما، متقابل اغیزې او د کورنۍ خبرتیاوې.',
  c_demo: 'ډیمو کورنۍ بار کړئ', c_total: 'میاشتنی لګښت', c_save: 'ممکنه میاشتنۍ سپما', c_items: 'درمل', c_people: 'کسان',
  c_ocr: 'د نسخې انځور سکین کړئ', c_clear: 'المارۍ پاکول', tab_cab: 'المارۍ', tab_family: 'کورنۍ', tab_stock: 'ذخیره او نیټه',
  who_me: 'زه', who_ammi: 'مور', who_abbu: 'پلار', who_child: 'ماشوم', who_other: 'بل',
  f_title: 'د کورنۍ پروفایلونه', f_add: 'کس اضافه کړئ', st_title: 'ذخیره او انقضا',
  rx_title: 'نسخې', rx_new: 'نوې نسخه', tab_rx: 'نسخې', tab_abx: 'انټي بیوټیک کورسونه',
  ax_title: 'د انټي بیوټیک خوندیتوب', r_title: 'یادونې', r_today: 'د نن ورځې خوراکونه',
  s_title: 'خوندیتوب', s_fake: 'جعلي درمل وپیژنئ', s_report: 'د شکمن درمل راپور',
  set_title: 'ترتیبات او ډیټا', set_lang: 'ژبه', set_lang_s: 'د اپلیکیشن ژبه وټاکئ (انګلیسي، اردو، سندي، پښتو).',
  ab_title: 'د دوائي په اړه', ab_done_ext: 'بشپړ شوي FYP ځانګړتیاوې (8/8)',
  map_title: 'نږدې فارمسۍ او بیې', map_locate: 'زما ځای ومومئ',
  crowd_title: 'د ټولنې بیې او ماډریشن', crowd_signin: 'OTP ننوتل',
  ocr_title: 'نسخه سکین کړئ (OCR)', pwa_title: 'PWA او شالید یادونې', pwa_install: 'اپلیکیشن انسټال کړئ',
  save: 'ثبتول', cancel: 'لغوه', close: 'بندول',
};

const DICT: Record<Lang, Record<string, string>> = {
  en: { ...baseI18n.en, ...EXTRA_EN },
  ur: { ...baseI18n.ur, ...EXTRA_UR },
  sd: { ...baseI18n.ur, ...EXTRA_UR, ...SD_DICT },
  ps: { ...baseI18n.ur, ...EXTRA_UR, ...PS_DICT },
};

export function translate(lang: Lang, key: string): string {
  return DICT[lang]?.[key] ?? DICT.en[key] ?? key;
}

export function localizedName(lang: Lang, obj: { en: string; ur: string; sd?: string; ps?: string }): string {
  if (lang === 'sd') return obj.sd || obj.ur || obj.en;
  if (lang === 'ps') return obj.ps || obj.ur || obj.en;
  if (lang === 'ur') return obj.ur || obj.en;
  return obj.en;
}

export function bilingualPair(lang: Lang, obj: BilingualText): { primary: string; secondary: string; primaryRtl: boolean; secondaryRtl: boolean } {
  if (isRtl(lang)) {
    return {
      primary: localizedName(lang, obj),
      secondary: obj.en,
      primaryRtl: true,
      secondaryRtl: false,
    };
  }
  return {
    primary: obj.en,
    secondary: obj.ur,
    primaryRtl: false,
    secondaryRtl: true,
  };
}
