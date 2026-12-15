---
model: sonnet
name: saudi-numbers
description: Write Saudi riyal amounts in Arabic words (tafqeet) for invoices, cheques and receipts, and validate Saudi IBANs, VAT registration numbers and commercial registration numbers. Use when code or a document needs an amount in words, or checks an IBAN, VAT number or CR number.
---

# Saudi numbers

Tested helpers are in [`saudi-numbers.mjs`](saudi-numbers.mjs) (JavaScript, no dependencies; it imports `normalizeDigits` from the `saudi-localization` skill, so keep both folders together). In other languages, port the rules and the test cases in `tests/saudi-numbers.test.mjs`.

Banks and ZATCA can require exact wording or formats. For a cheque, a contract or a tax invoice, compare the output with the current official requirement before shipping.

## Amount in words (tafqeet)

`tafqeet(1234.56)` returns `ألف ومئتان وأربعة وثلاثون ريالاً سعودياً وست وخمسون هللة`.

Rules the helper applies:

- The riyal is masculine and the halala feminine, so 3 to 10 take opposite-gender numerals: `ثلاثة ريالات` but `ثلاث هللات`.
- 1 and 2 use the noun alone: `ريال واحد`, `ريالان`, `هللة واحدة`, `هللتان`. In `101` the noun comes after the hundreds: `مئة وريال واحد`.
- 11 to 99 take a singular noun with tanween (`أحد عشر ريالاً`); 100 and the round thousands take the bare singular (`مئة ريال`, `ألف ريال`).
- A dual loses its nun before the counted noun: `ألفا ريال`, `مليونا ريال`, `مئتا ريال`.
- A scale word that ends the number is not given tanween: `أحد عشر ألف ريال`, but `أحد عشر ألفاً وخمسة ريالات`.

Options:

- `oblique: true` for genitive or accusative endings (`ريالين`, `اثني عشر`, `ألفي ريال`), for example after `مبلغ وقدره`.
- `only: true` wraps the text as `فقط ... لا غير`.
- `saudi: false` drops the adjective: by default the riyal reads `ريال سعودي`, `ريالان سعوديان`, `ثلاثة ريالات سعودية`, `أحد عشر ريالاً سعودياً`, as in Saudi cheque wording. The halala has no adjective.
- `hundred: 'مائة'` switches the spelling from the default `مئة` to `مائة`.

It throws `RangeError` for negative amounts, more than 2 decimals, and 1 trillion or more. Do not round for the user: a wrong amount in words on a cheque is worse than an error. Arabic digits and the separators `٬` and `٫` are accepted.

Limits:

- One public guide (falakcart.com) writes `ريال واحد` (and calls `واحد ريال` wrong) and adds `سعودي` after the riyal; it does not show 101, so `مئة وريال واحد` follows the grammar rule, not a bank sample. No official source on the exact cheque wording was found; ask your bank if it matters.
- For numbers like 102,000 the grammar books differ in wording. The helper gives one valid form; ask a bank or an Arabic editor if the exact wording matters.

## IBAN

- Saudi IBAN: `SA`, 2 check digits, a 2-digit bank code, 18 digits of account number; 24 characters in all.
- `parseSaudiIban` checks the shape and the mod-97 check and returns the bank code, the account part and a display string. It does not say which bank the code belongs to; take that from SAMA's current list.
- `isValidIban` does the mod-97 check for any country.
- A passing check means the number is well formed, not that the account exists. Show IBANs in a left-to-right element (`dir="ltr"`).

## VAT and commercial registration numbers

- VAT registration number: 15 digits, starting and ending with `3`. The 15 digits are confirmed by e-invoicing integration guides; the 3-at-both-ends rule is widely reported but not confirmed here against ZATCA's XML Implementation Standard, so check it there before relying on it. `isVatNumberShape` checks that shape only.
- Commercial registration number: 10 digits. `isCrNumberShape` checks the length only.
- Neither check proves the number is registered. Use the official lookup when it matters.

## Report

List each problem with the file and line, the input that breaks it, and the fix. Mark anything you could not run or verify.
