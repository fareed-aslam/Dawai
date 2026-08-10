import type { Brand, BrandRow, DosageForm, Lang, Molecule, TherapeuticClass } from '@/types/dawai';
import { translate } from '@/i18n';
import { FORMS, slug, TC_LIST } from './utils';

const CSV_ALIASES: Record<string, string[]> = {
  molecule: ['molecule', 'generic', 'generic name', 'salt', 'inn', 'active ingredient', 'molecule_en'],
  molecule_ur: ['molecule_ur', 'urdu', 'generic_ur', 'name_ur'],
  tc: ['tc', 'therapeutic class', 'category', 'group'],
  cls: ['class', 'drug class', 'pharmacology'],
  uses: ['uses', 'used for', 'indication', 'indications'],
  uses_ur: ['uses_ur', 'indication_ur'],
  counsel: ['counsel', 'counselling', 'advice', 'note'],
  brand: ['brand', 'brand name', 'trade name', 'product', 'medicine'],
  manufacturer: ['manufacturer', 'company', 'mfr', 'pharma', 'maker'],
  strength: ['strength', 'dose', 'dosage', 'mg'],
  form: ['form', 'dosage form', 'type'],
  units: ['units', 'pack size', 'packsize', 'qty', 'count', 'tablets', 'capsules'],
  pack: ['pack', 'pack label', 'packing'],
  mrp: ['mrp', 'price', 'pack price', 'retail price', 'rs'],
  originator: ['originator', 'orig', 'innovator'],
  gtin: ['gtin', 'barcode', 'ean', 'ean13', 'ean-13'],
};

/** RFC-4180 compliant character-level CSV parser (handles quotes, escaped quotes, CRLF, UTF-8 BOM). */
export function parseCsv(text: string): string[][] {
  const s = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQ = false;

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQ) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQ = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQ = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\r' || c === '\n') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some(x => x.trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  row.push(field);
  if (row.some(x => x.trim() !== '')) rows.push(row);
  return rows;
}

function csvColumns(header: string[]): Record<string, number> {
  const norm = header.map(h => h.trim().toLowerCase().replace(/\s+/g, ' '));
  const col: Record<string, number> = {};
  Object.entries(CSV_ALIASES).forEach(([key, names]) => {
    const idx = norm.findIndex(h => names.includes(h));
    if (idx >= 0) col[key] = idx;
  });
  return col;
}

export interface CsvImportResult {
  ok: BrandRow[];
  newMolecules: Molecule[];
  bad: { row: number; reason: string }[];
  gtin: Record<string, string>;
  cols: Record<string, number> | null;
}

/**
 * Enhanced DRAP-style CSV importer (implements Student Extension #1):
 * - Matches existing molecules OR automatically creates new Molecule records when unknown molecules appear
 *   using optional `molecule_ur`, `tc`, `class`, `uses`, `uses_ur`, `counsel` columns (with sensible defaults).
 */
export function importDrapMrp(
  csvText: string,
  existingMolecules: Molecule[],
  existingBrands: Brand[],
  lang: Lang
): CsvImportResult {
  const rows = parseCsv(csvText);
  if (!rows.length) return { ok: [], newMolecules: [], bad: [], gtin: {}, cols: null };

  const col = csvColumns(rows[0]);
  const required = ['molecule', 'brand', 'manufacturer', 'strength', 'form', 'units', 'mrp'];
  if (required.some(k => col[k] == null)) {
    return {
      ok: [],
      newMolecules: [],
      bad: [{ row: 1, reason: translate(lang, 'set_csv_err_cols') }],
      gtin: {},
      cols: col,
    };
  }

  const ok: BrandRow[] = [];
  const bad: { row: number; reason: string }[] = [];
  const gtin: Record<string, string> = {};
  const seenBrands = new Set(existingBrands.map(b => b.id));

  const molByKey = new Map<string, Molecule>();
  existingMolecules.forEach(m => {
    molByKey.set(m.id.toLowerCase(), m);
    molByKey.set(m.en.toLowerCase(), m);
    if (m.ur) molByKey.set(m.ur.trim(), m);
  });

  const newMolecules: Molecule[] = [];

  rows.slice(1).forEach((r, i) => {
    const get = (k: string) => (col[k] == null ? '' : String(r[col[k]] ?? '').trim());
    const rawMol = get('molecule');
    const brandName = get('brand');
    const mfr = get('manufacturer');
    const strength = get('strength');
    const formRaw = get('form').toLowerCase() as DosageForm;
    const units = +get('units');
    const mrp = +get('mrp').replace(/[^0-9.]/g, '');
    const line = i + 2;

    if (!rawMol) {
      bad.push({ row: line, reason: `${translate(lang, 'set_csv_err_mol')}: (empty)` });
      return;
    }
    if (!FORMS.includes(formRaw)) {
      bad.push({ row: line, reason: `${translate(lang, 'set_csv_err_form')}: ${get('form')}` });
      return;
    }
    if (!(units > 0) || !(mrp > 0)) {
      bad.push({ row: line, reason: translate(lang, 'set_csv_err_num') });
      return;
    }

    // Resolve existing molecule or create a new molecule record!
    let mol =
      molByKey.get(rawMol.toLowerCase()) ||
      molByKey.get(slug(rawMol)) ||
      molByKey.get(rawMol);

    if (!mol) {
      const molId = slug(rawMol);
      if (!molId) {
        bad.push({ row: line, reason: `${translate(lang, 'set_csv_err_mol')}: ${rawMol}` });
        return;
      }
      const rawTc = get('tc').toLowerCase() as TherapeuticClass;
      const tc: TherapeuticClass = TC_LIST.includes(rawTc) ? rawTc : 'other';
      const molEn = rawMol.charAt(0).toUpperCase() + rawMol.slice(1);
      const molUr = get('molecule_ur') || molEn;
      const cls = get('cls') || 'DRAP imported medicine';
      const usesEn = get('uses') || `Prescription / OTC medicine containing ${molEn}. Verify indication with your pharmacist.`;
      const usesUr = get('uses_ur') || `${molUr} پر مشتمل درآمد شدہ دوا۔ استعمال کے لیے فارماسسٹ سے تصدیق کریں۔`;
      const counselEn = get('counsel') || 'Take exactly as prescribed; verify strength and expiry on the physical carton.';
      const counselUr = 'ڈاکٹر کی ہدایت کے مطابق لیں؛ ڈبے پر طاقت اور میعاد کی تصدیق کریں۔';

      mol = {
        id: molId,
        en: molEn,
        ur: molUr,
        tc,
        ik: molId,
        cls,
        uses: { en: usesEn, ur: usesUr },
        counsel: { en: counselEn, ur: counselUr },
        tags: [molEn.toLowerCase(), molUr, ...usesEn.toLowerCase().split(/[\s,;]+/).filter(w => w.length > 3).slice(0, 4)],
        imported: true,
      };
      molByKey.set(mol.id, mol);
      molByKey.set(mol.en.toLowerCase(), mol);
      newMolecules.push(mol);
    }

    const id = slug(`${brandName}-${strength}-${formRaw}`);
    if (seenBrands.has(id)) {
      bad.push({ row: line, reason: `${translate(lang, 'set_csv_dup')}: ${brandName}` });
      return;
    }
    seenBrands.add(id);

    const pack =
      get('pack') ||
      `${units} ${formRaw === 'tablet' ? 'tabs' : formRaw === 'capsule' ? 'caps' : formRaw}`;
    const orig = /^(1|true|yes|y)$/i.test(get('originator')) ? 1 : 0;

    ok.push([mol.id, brandName, mfr, strength, formRaw, units, pack, mrp, orig]);
    const code = get('gtin').replace(/\D/g, '');
    if (code.length >= 8) gtin[code] = id;
  });

  return { ok, newMolecules, bad, gtin, cols: col };
}

/** Sample CSV demonstrating both new brands on existing molecules AND brand-new molecules! */
export function buildSampleCsv(): string {
  const head =
    'molecule,molecule_ur,tc,class,uses,brand,manufacturer,strength,form,units,pack,mrp,originator,gtin';
  const rows = [
    'paracetamol,پیراسیٹامول,pain,Analgesic · antipyretic,Fever and mild pain,Disprol,Reckitt,500 mg,tablet,100,100 tabs,390,0,8964000990011',
    'metformin,میٹفارمن,diabetes,Biguanide,Type 2 diabetes,Neodipar,Sanofi,500 mg,tablet,50,50 tabs,285,0,8964000990028',
    'febuxostat,فیبکسوسٹیٹ,other,Xanthine oxidase inhibitor,Chronic gout and high uric acid,Zurig,Getz Pharma,40 mg,tablet,20,20 tabs,540,0,8964000990035',
    'febuxostat,فیبکسوسٹیٹ,other,Xanthine oxidase inhibitor,Chronic gout and high uric acid,Febuget,Sami Pharma,40 mg,tablet,20,20 tabs,380,0,8964000990042',
    'dapagliflozin,ڈاپاگلیفلوزن,diabetes,SGLT2 inhibitor,Type 2 diabetes and heart failure,Forxiga,AstraZeneca,10 mg,tablet,14,14 tabs,1450,1,8964000990059',
    'dapagliflozin,ڈاپاگلیفلوزن,diabetes,SGLT2 inhibitor,Type 2 diabetes and heart failure,Dapaglyn,Getz Pharma,10 mg,tablet,14,14 tabs,620,0,8964000990066',
  ];
  return [head, ...rows].join('\n');
}
