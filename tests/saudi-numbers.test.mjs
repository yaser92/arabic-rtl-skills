// Run: node --test tests/saudi-numbers.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  tafqeet, isValidIban, parseSaudiIban, isVatNumberShape, isCrNumberShape,
} from '../skills/saudi-numbers/saudi-numbers.mjs';

const cases = {
  0: 'صفر ريال',
  1: 'ريال واحد',
  2: 'ريالان',
  3: 'ثلاثة ريالات',
  10: 'عشرة ريالات',
  11: 'أحد عشر ريالاً',
  12: 'اثنا عشر ريالاً',
  21: 'واحد وعشرون ريالاً',
  99: 'تسعة وتسعون ريالاً',
  100: 'مئة ريال',
  101: 'مئة وريال واحد',
  200: 'مئتا ريال',
  300: 'ثلاثمئة ريال',
  1000: 'ألف ريال',
  1001: 'ألف وريال واحد',
  2000: 'ألفا ريال',
  2002: 'ألفان وريالان',
  3000: 'ثلاثة آلاف ريال',
  11000: 'أحد عشر ألف ريال',
  11005: 'أحد عشر ألفاً وخمسة ريالات',
  200000: 'مئتا ألف ريال',
  250000: 'مئتان وخمسون ألف ريال',
  1500000: 'مليون وخمسمئة ألف ريال',
  2000000: 'مليونا ريال',
  3000000: 'ثلاثة ملايين ريال',
  0.01: 'هللة واحدة',
  0.02: 'هللتان',
  0.03: 'ثلاث هللات',
  0.5: 'خمسون هللة',
  1.5: 'ريال واحد وخمسون هللة',
  1234.56: 'ألف ومئتان وأربعة وثلاثون ريالاً وست وخمسون هللة',
};

test('tafqeet', () => {
  for (const [amount, words] of Object.entries(cases)) assert.equal(tafqeet(amount, { saudi: false }), words, amount);
});

test('tafqeet with the Saudi adjective (default)', () => {
  const saudi = {
    0: 'صفر ريال سعودي', 1: 'ريال سعودي واحد', 2: 'ريالان سعوديان', 3: 'ثلاثة ريالات سعودية',
    11: 'أحد عشر ريالاً سعودياً', 100: 'مئة ريال سعودي', 101: 'مئة وريال سعودي واحد',
    2000: 'ألفا ريال سعودي', 11005: 'أحد عشر ألفاً وخمسة ريالات سعودية',
    1.5: 'ريال سعودي واحد وخمسون هللة',
  };
  for (const [amount, words] of Object.entries(saudi)) assert.equal(tafqeet(amount), words, amount);
});

test('tafqeet options and input', () => {
  assert.equal(tafqeet(12, { oblique: true, saudi: false }), 'اثني عشر ريالاً');
  assert.equal(tafqeet(2000, { oblique: true, saudi: false }), 'ألفي ريال');
  assert.equal(tafqeet('١٬٢٣٤٫٥٦', { only: true }),
    'فقط ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وست وخمسون هللة لا غير');
  assert.equal(tafqeet(300, { hundred: 'مائة', saudi: false }), 'ثلاثمائة ريال');
  assert.equal(tafqeet('10.5', { saudi: false }), 'عشرة ريالات وخمسون هللة');
});

test('tafqeet refuses what it cannot say exactly', () => {
  for (const bad of [-1, 1.234, '1e21', 1e12, '', 'abc', NaN]) {
    assert.throws(() => tafqeet(bad), RangeError, String(bad));
  }
});

test('iban', () => {
  assert.equal(isValidIban('GB82 WEST 1234 5698 7654 32'), true);
  assert.equal(isValidIban('GB82 WEST 1234 5698 7654 33'), false);
  const ok = parseSaudiIban('sa03 8000 0000 6080 1016 7519');
  assert.equal(ok.bankCode, '80');
  assert.equal(ok.display, 'SA03 8000 0000 6080 1016 7519');
  assert.equal(parseSaudiIban('SA03 8000 0000 6080 1016 7518'), null); // wrong check
  assert.equal(parseSaudiIban('GB82 WEST 1234 5698 7654 32'), null);   // not Saudi
  assert.equal(parseSaudiIban('SA0380000000608010167'), null);          // too short
});

test('vat and cr shape', () => {
  assert.equal(isVatNumberShape('300000000000003'), true);
  assert.equal(isVatNumberShape('٣٠٠٠٠٠٠٠٠٠٠٠٠٠٣'), true);
  assert.equal(isVatNumberShape('310000000000004'), false);
  assert.equal(isVatNumberShape('30000000000003'), false);
  assert.equal(isCrNumberShape('1010000000'), true);
  assert.equal(isCrNumberShape('101000000'), false);
});
