// Amounts in Arabic words (tafqeet) and Saudi identifier checks. No dependencies.
import { normalizeDigits } from '../saudi-localization/saudi.mjs';

// ---- tafqeet --------------------------------------------------------------

// Units 3-9: a masculine noun takes the form with taa marbuta, a feminine noun the form without.
const MASC = ['ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const FEM = ['ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع'];
const TENS = ['', '', 'عشر', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع'];

// With the adjective the riyal reads «ريال سعودي», «ريالان سعوديان», «ثلاثة ريالات سعودية», «أحد عشر ريالاً سعودياً».
const riyal = (saudi) => saudi
  ? { sing: 'ريال سعودي', one: 'ريال سعودي واحد', dual: ['ريالان سعوديان', 'ريالين سعوديين'], plural: 'ريالات سعودية', tamyeez: 'ريالاً سعودياً', fem: false }
  : { sing: 'ريال', one: 'ريال واحد', dual: ['ريالان', 'ريالين'], plural: 'ريالات', tamyeez: 'ريالاً', fem: false };
const HALALA = { sing: 'هللة', one: 'هللة واحدة', dual: ['هللتان', 'هللتين'], plural: 'هللات', tamyeez: 'هللة', fem: true };
const SCALES = [
  { sing: 'مليار', dual: ['ملياران', 'مليارين'], plural: 'مليارات', size: 1e9 },
  { sing: 'مليون', dual: ['مليونان', 'مليونين'], plural: 'ملايين', size: 1e6 },
  { sing: 'ألف', dual: ['ألفان', 'ألفين'], plural: 'آلاف', size: 1e3 },
];

// The dual loses its final nun when it is directly followed by the counted noun: ألفا ريال.
const construct = (dual, o) => dual[o ? 1 : 0].slice(0, -2) + (o ? 'ي' : 'ا');

function unit(d, fem, o, inCompound) {
  if (d === 1) return fem ? (inCompound ? 'إحدى' : 'واحدة') : 'واحد';
  if (d === 2) return fem ? (o ? 'اثنتين' : 'اثنتان') : (o ? 'اثنين' : 'اثنان');
  return (fem ? FEM : MASC)[d - 3];
}

function below100(n, fem, o) {
  if (n < 10) return unit(n, fem, o, false);
  if (n === 10) return fem ? 'عشر' : 'عشرة';
  if (n < 20) {
    const u = n - 10;
    if (u === 2) return fem ? (o ? 'اثنتي عشرة' : 'اثنتا عشرة') : (o ? 'اثني عشر' : 'اثنا عشر');
    return `${u === 1 ? (fem ? 'إحدى' : 'أحد') : unit(u, fem, o, true)} ${fem ? 'عشرة' : 'عشر'}`;
  }
  const t = TENS[Math.floor(n / 10)] + (o ? 'ين' : 'ون');
  const u = n % 10;
  return u ? `${unit(u, fem, o, true)} و${t}` : t;
}

function hundreds(h, o, asConstruct) {
  if (h === 1) return 'مائة';
  if (h === 2) return asConstruct ? (o ? 'مائتي' : 'مائتا') : (o ? 'مائتين' : 'مائتان');
  return FEM[h - 3] + 'مائة';
}

/** Words for 1..999 counting a noun of the given gender. */
function group(c, fem, o, asConstruct = false) {
  const h = Math.floor(c / 100);
  const r = c % 100;
  const parts = [];
  if (h) parts.push(hundreds(h, o, asConstruct && r === 0));
  if (r) parts.push(below100(r, fem, o));
  return parts.join(' و');
}

/** One counted noun after a number from 1..999 (the last 1-3 digits of an amount). */
function countedUnits(c, noun, o, followsScale) {
  const r = c % 100;
  const rest = c - r;
  if (r === 1 || r === 2) {
    const tail = r === 1 ? noun.one : noun.dual[o ? 1 : 0];
    return rest ? `${hundreds(rest / 100, o, false)} و${tail}` : tail;
  }
  if (r === 0) return `${group(c, noun.fem, o, true)} ${noun.sing}`;
  if (r <= 10) return `${group(c, noun.fem, o)} ${noun.plural}`;
  return `${group(c, noun.fem, o)} ${noun.tamyeez}`;
}

function spell(n, noun, o) {
  const parts = [];
  const counts = SCALES.map((s) => Math.floor(n / s.size) % 1000);
  const units = n % 1000;
  counts.forEach((c, i) => {
    if (!c) return;
    const s = SCALES[i];
    const last = !units && counts.slice(i + 1).every((x) => !x);
    const r = c % 100;
    if (c === 1) parts.push(s.sing);
    else if (c === 2) parts.push(last ? construct(s.dual, o) : s.dual[o ? 1 : 0]);
    else if (r >= 3 && r <= 10) parts.push(`${group(c, false, o)} ${s.plural}`);
    else if (r >= 11) parts.push(`${group(c, false, o)} ${s.sing}${last ? '' : 'اً'}`);
    else parts.push(`${group(c, false, o, true)} ${s.sing}`);
  });
  if (!units) return `${parts.join(' و')} ${noun.sing}`;
  parts.push(countedUnits(units, noun, o));
  return parts.join(' و');
}

/**
 * Amount in Saudi riyals and halalas as Arabic words.
 * amount: number or string, at most 2 decimals, below 1 trillion (Arabic digits accepted).
 * options: oblique (genitive/accusative endings, e.g. ريالين), only (wrap as «فقط ... لا غير»),
 *          hundred ('مئة' by default; 'مائة' for the longer spelling),
 *          saudi (default true: adds «سعودي» after the riyal; false for the bare «ريال»).
 * Throws RangeError for anything it cannot say exactly (negative, 3+ decimals, too large).
 */
export function tafqeet(amount, { oblique = false, only = false, hundred = 'مئة', saudi = true } = {}) {
  const text = normalizeDigits(String(amount)).trim().replace(/[٬,\s]/g, '').replace('٫', '.');
  const m = text.match(/^(\d{1,12})(?:\.(\d{1,2}))?$/);
  if (!m) throw new RangeError(`Cannot spell this amount: ${amount}`);
  const riyals = Number(m[1]);
  const halalas = Number((m[2] ?? '').padEnd(2, '0'));
  const pieces = [];
  if (riyals) pieces.push(spell(riyals, riyal(saudi), oblique));
  if (halalas) pieces.push(spell(halalas, HALALA, oblique));
  let out = pieces.length ? pieces.join(' و') : `صفر ${riyal(saudi).sing}`;
  if (hundred === 'مئة') out = out.replace(/مائ/g, 'مئ');
  return only ? `فقط ${out} لا غير` : out;
}

// ---- identifiers ----------------------------------------------------------

const compact = (s) => normalizeDigits(s).replace(/[\s\-.‎‏⁦-⁩]/g, '').toUpperCase();

/** ISO 13616 check (mod 97) for any country's IBAN. */
export function isValidIban(input) {
  const iban = compact(String(input));
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const moved = iban.slice(4) + iban.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const v = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
    for (const digit of v) rem = (rem * 10 + Number(digit)) % 97;
  }
  return rem === 1;
}

/** Saudi IBAN: SA + 2 check digits + 2-digit bank code + 18-digit account number (24 characters). */
export function parseSaudiIban(input) {
  const iban = compact(String(input));
  if (!/^SA\d{22}$/.test(iban) || !isValidIban(iban)) return null;
  return { iban, bankCode: iban.slice(4, 6), account: iban.slice(6), display: iban.replace(/(.{4})/g, '$1 ').trim() };
}

/** VAT registration number: 15 digits, first and last digit 3. Shape only; the 3-at-both-ends rule is unconfirmed against ZATCA's XML standard. */
export const isVatNumberShape = (input) => /^3\d{13}3$/.test(compact(String(input)));

/** Commercial registration number: 10 digits. Shape only; existence needs the Ministry of Commerce. */
export const isCrNumberShape = (input) => /^\d{10}$/.test(compact(String(input)));
