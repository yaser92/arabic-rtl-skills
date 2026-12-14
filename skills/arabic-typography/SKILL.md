---
model: sonnet
name: arabic-typography
description: Choose and configure fonts and text styling for Arabic interfaces and documents (web, PDF, slides). Use when the user asks about Arabic fonts, line height, readability, tashkeel, numerals, or when Arabic text looks broken, cramped, or disconnected.
---

# Arabic typography

## Core rules

- **Never add `letter-spacing`** to Arabic text. Arabic letters connect, and some browsers insert gaps between joined letters when tracking is applied (the W3C Arabic layout requirements advise against it). If a design uses wide tracking for Latin headings, set `letter-spacing: 0` on Arabic runs (for example under `:lang(ar)`).
- **No uppercase/lowercase logic.** Arabic has no case, so `text-transform: uppercase` does nothing useful; do not rely on it for hierarchy.
- **Do not fake bold or italic.** Arabic text is not normally italicized (a few fonts ship designed slanted styles). Use a font that ships a real bold weight, and do not synthesize slant, which distorts letterforms. Use size, weight, or color for emphasis instead.
- **Line height.** Arabic needs more vertical room than Latin because of dots and diacritics above and below the line. Start around `1.7` for body text and adjust per font; check headings separately. `1.7` is a rule of thumb, not a standard; the W3C Arabic layout requirements only note that Arabic ascenders and descenders extend further than Latin.
- **Size.** Arabic often looks smaller than Latin at the same `font-size`. When mixing scripts, test them side by side rather than assuming equal sizes.
- **Justification.** Avoid `text-align: justify` for Arabic unless you have tested it in your target browsers. Browsers justify Arabic by widening the spaces between words (CSS Text Level 3 says justification must not open gaps between joined letters), and in narrow columns that gives visibly uneven spacing.

## Font stacks

- Put the Arabic-capable font first for Arabic content, and end the stack with a generic family (`sans-serif`). Test that no glyph falls back to a font that does not match.
- Verify a font's licence before embedding or redistributing it. Many popular Arabic fonts are free for web use (for example families published under the SIL Open Font License), but check each one.
- Always test the real strings: connected letterforms, `ي`/`ى`, `ة`, hamza forms, lam-alef, and a sentence with tashkeel (`ً ٌ ٍ َ ُ ِ ّ ْ`).

```css
:lang(ar) {
  font-family: "YourArabicFont", system-ui, sans-serif;
  letter-spacing: 0;
  line-height: 1.7;
}
```

## Numerals

- Several digit systems are in use: Western (0-9), Arabic-Indic (٠-٩, U+0660), and for Persian and Urdu Extended Arabic-Indic (۰-۹, U+06F0). Which one is right depends on the audience and region; ask rather than assume, and do not mix the two Arabic-script sets in one value.
- Calendars differ too: set `calendar` explicitly (for example Gregorian or Umm al-Qura) and check `resolvedOptions().calendar`, because defaults for `ar-SA` vary by engine and version.
- The locale tag decides the digits. In Chrome 156, `Intl.NumberFormat("ar-SA")` and `("ar-EG")` produce Arabic-Indic digits (`١٬٢٣٤٫٥`), while plain `"ar"` produces Western digits (`1,234.5`); add `-u-nu-latn` to force Western digits. Defaults can differ by browser and version, so test the target environment.
- Format numbers, dates, and currency with the platform's locale APIs (`Intl.NumberFormat`, `Intl.DateTimeFormat`) instead of string replacement, and confirm the output for the target locale.
- Keep phone numbers, IDs, and codes in a consistent system and wrap them in `dir="ltr"` (see the `bidi-text-bugs` skill).

## Print and PDF

- Embedding the font is necessary but not enough. Disconnected or reversed Arabic in a PDF usually means the generator does not shape letters into their connected forms or reorder mixed-direction text; some libraries embed the font and still print separate letters (for example fpdf2 without text shaping enabled, jsPDF, older ReportLab). Use a renderer that handles shaping and direction (headless Chrome/Puppeteer, WeasyPrint, XeLaTeX/LuaLaTeX, or the library's shaping mode), or preprocess the text with a reshaper plus a bidi library, and verify the result on a rendered page.
- Check right-to-left page order, margins (gutter side), and page-number placement.
- Convert a sample page to an image and look at it. Text extraction can be correct while rendering is wrong, and the reverse.

## Output

Give a short recommendation (font stack, size, line height, numerals) with the reason for each, and list anything you could not verify without seeing the rendered page.
