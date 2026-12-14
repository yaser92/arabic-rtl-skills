// Run: node --test tests/saudi.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeDigits, toE164Mobile, nationalIdType, parseShortAddress,
  riyadhDate, formatHijri, isWeekend, formatSAR,
} from '../skills/saudi-localization/saudi.mjs';

test('digits', () => {
  assert.equal(normalizeDigits('٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹'), '0123456789 0123456789');
});

test('mobile', () => {
  for (const ok of ['0551234567', '551234567', '+966 55 123 4567', '00966-551234567', '٠٥٥١٢٣٤٥٦٧']) {
    assert.equal(toE164Mobile(ok), '+966551234567', ok);
  }
  for (const bad of ['', '0112345678', '055123456', '05512345678', '+966 055 123 4567']) {
    assert.equal(toE164Mobile(bad), null, bad);
  }
});

test('national id (made-up numbers)', () => {
  assert.equal(nationalIdType('1000000008'), 'citizen');
  assert.equal(nationalIdType('2100000005'), 'resident');
  assert.equal(nationalIdType('١٠١٢٣٤٥٦٧٢'), 'citizen');
  for (const bad of ['1000000009', '3000000004', '100000000', 'abcdefghij']) {
    assert.equal(nationalIdType(bad), null, bad);
  }
});

test('short address', () => {
  assert.equal(parseShortAddress('rrrd 2929'), 'RRRD2929');
  assert.equal(parseShortAddress('RRR2929'), null);
});

test('dates use Riyadh, not UTC', () => {
  const lateUtc = new Date('2026-02-17T21:30:00Z'); // 00:30 on the 18th in Riyadh
  assert.equal(riyadhDate(lateUtc), '2026-02-18');
  assert.match(formatHijri(lateUtc, 'en'), /Ramadan 1, 1447/);
  assert.match(formatHijri(lateUtc), /1 رمضان 1447/);
});

test('weekend is Friday and Saturday', () => {
  const day = (d) => isWeekend(new Date(`2026-12-${d}T12:00:00Z`));
  assert.deepEqual(['17', '18', '19', '20'].map(day), [false, true, true, false]);
});

test('money', () => {
  assert.equal(formatSAR(1234.5), '⁦SAR 1,234.50⁩');
  assert.equal(formatSAR(5, { symbol: true }), '⁦⃁ 5.00⁩');
});
