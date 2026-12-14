---
model: sonnet
name: saudi-localization
description: Localize software for Saudi Arabia. Use when code formats or validates Saudi Riyal amounts or the new riyal symbol, Hijri (Umm al-Qura) dates, Saudi mobile numbers, national ID or Iqama numbers, National Address short codes, Riyadh time, or the Friday-Saturday weekend.
---

# Saudi localization

Tested helpers for everything below are in [`saudi.mjs`](saudi.mjs) (JavaScript, no dependencies). In other languages, port the same rules and the test cases.

Rules change. For anything legal or financial, check the current official source before shipping.

## Riyal symbol

- The symbol was approved on 20 February 2025 ([SAMA](https://www.sama.gov.sa/en-US/Currency/SRS/Pages/default.aspx)) and encoded as `U+20C1 SAUDI RIYAL SIGN` in Unicode 17.0.
- Many fonts and devices do not have the glyph yet and show an empty box. Use it only with a font you ship or have checked; otherwise write `SAR` or `ر.س`.
- Do not use `U+FDFC` (`﷼`) as a stand-in: it is a different sign.
- Press coverage of SAMA's guidelines puts the symbol to the left of the number with a space. Read the guidelines from SAMA before a brand or print release.
- In RTL text, isolate the amount (`<bdi dir="ltr">` or `U+2066`…`U+2069`) so the symbol does not jump sides.
- `Intl.NumberFormat` with `currency: 'SAR'` may still print `ر.س` or `SAR`, depending on the runtime's ICU data. Do not assume it emits the new symbol.
- Keep the currency code `SAR` in APIs and the database. The symbol is display only.

## Hijri dates

- Name the calendar: `ar-SA-u-ca-islamic-umalqura`. Plain `ar-SA` gives a Hijri date in some runtimes and a Gregorian date in others (Node 26 gives Gregorian).
- Set `timeZone: 'Asia/Riyadh'`.
- Umm al-Qura is a calculated calendar. Announced dates for Ramadan and Eid come from moon sighting and can differ by a day; let an administrator override them.
- The religious day starts at sunset; software dates change at midnight. Say which one a deadline means.
- Store instants in UTC and convert for display. Do not store Hijri strings as the source of truth.

## Time and week

- Riyadh is UTC+3 with no daylight saving. Still use the `Asia/Riyadh` zone name, not a fixed offset.
- `date.toISOString().slice(0, 10)` is the UTC day: between 00:00 and 03:00 in Riyadh it returns yesterday.
- `getDay()` and `getDate()` follow the device or server time zone. Derive the weekday in `Asia/Riyadh`, as `isWeekend` does.
- The weekend is Friday and Saturday, so the working week starts on Sunday. Check calendar widgets, "business days" logic, SLAs, and weekly reports.
- Public holidays (the Eids, National Day, Founding Day) are not computable from the weekend rule; make them configurable.

## Mobile numbers

- Store E.164: `+9665XXXXXXXX`. Accept `05…`, `5…`, `9665…`, `009665…`, spaces, dashes, and Arabic digits.
- Do not guess the carrier from the prefix: numbers can be ported.
- Display with `dir="ltr"`, or the digit groups reorder in RTL text.

## National ID and Iqama

- 10 digits; `1` for citizens, `2` for residents. Community validators also apply a Luhn check digit; this is not an official specification.
- A passing check means the number is well formed, not that it exists or belongs to the user.
- This is sensitive personal data under the Saudi PDPL: collect it only when needed, mask it in logs, and never send real ones to tests.

## National Address

- The short code is 4 letters and 4 digits ([SPL](https://splonline.com.sa/en/national-address-1/)). Validate the shape only; existence needs SPL's service.
- A full address also has a building number, street, district, city, postal code (5 digits), and an additional number. Do not force it into "state/ZIP" forms.

## Input

- Both digit ranges occur (`U+0660`-`U+0669` and `U+06F0`-`U+06F9`); `normalizeDigits` handles both. Convert Arabic-Indic digits to ASCII before validating or parsing any numeric field. `Number('١٢')` is `NaN`, and `\d` in JavaScript does not match them.

## Report

List each problem with the file and line, the input that breaks it, and the fix. Mark anything you could not run or verify.
