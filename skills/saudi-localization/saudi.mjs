// Small helpers for Saudi-facing software. No dependencies; needs full ICU (the Node default).

const TZ = 'Asia/Riyadh';

/** Arabic-Indic (U+0660) and Extended Arabic-Indic (U+06F0) digits to ASCII. */
export const normalizeDigits = (text) =>
  String(text).replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf));

/** Saudi mobile number to E.164 (+9665XXXXXXXX), or null. */
export function toE164Mobile(input) {
  const compact = normalizeDigits(input).replace(/[\s\-().‎‏⁦-⁩]/g, '');
  const match = compact.match(/^(?:\+966|00966|966|0)?(5\d{8})$/);
  return match ? `+966${match[1]}` : null;
}

/**
 * 'citizen', 'resident' or null. Checks format and the Luhn digit used by community
 * validators (not an official specification). It never proves that the ID exists.
 */
export function nationalIdType(input) {
  const id = normalizeDigits(input).trim();
  if (!/^[12]\d{9}$/.test(id)) return null;
  const sum = [...id].reduce((total, char, i) => {
    const n = Number(char) * (i % 2 === 0 ? 2 : 1);
    return total + (n > 9 ? n - 9 : n);
  }, 0);
  if (sum % 10 !== 0) return null;
  return id[0] === '1' ? 'citizen' : 'resident';
}

/** National Address short code: 4 letters + 4 digits. Returns it upper-cased, or null. */
export function parseShortAddress(input) {
  const code = normalizeDigits(input).replace(/\s/g, '').toUpperCase();
  return /^[A-Z]{4}\d{4}$/.test(code) ? code : null;
}

/** Calendar day in Riyadh as YYYY-MM-DD. toISOString() gives the UTC day instead. */
export const riyadhDate = (date) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, calendar: 'gregory', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date);

/** Umm al-Qura date. The calendar is explicit: 'ar-SA' alone differs between runtimes. */
export const formatHijri = (date, language = 'ar') =>
  new Intl.DateTimeFormat(`${language}-SA-u-ca-islamic-umalqura-nu-latn`, {
    timeZone: TZ, dateStyle: 'long',
  }).format(date);

/** Friday or Saturday in Riyadh. Public holidays are not covered. */
export const isWeekend = (date) =>
  ['Fri', 'Sat'].includes(
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(date),
  );

/**
 * Amount with the currency on the left, isolated so RTL text cannot reorder it.
 * Pass { symbol: true } only where the font has U+20C1; otherwise "SAR" is used.
 */
export function formatSAR(amount, { symbol = false } = {}) {
  const number = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount);
  return `⁦${symbol ? '⃁' : 'SAR'} ${number}⁩`;
}
