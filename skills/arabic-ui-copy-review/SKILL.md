---
model: fable
name: arabic-ui-copy-review
description: Review Arabic user-interface text (buttons, errors, onboarding, notifications) for natural wording, consistent terminology, correct plurals and gender handling, and translation quality. Use when the user has translated or written Arabic UI strings, i18n files, or app-store text.
---

# Arabic UI copy review

Review the text as a native reader would meet it in the product, not as a translation exercise. Report issues; propose replacements; do not rewrite brand voice without being asked.

## Checklist

1. **Register.** Pick one register for the product (formal Modern Standard Arabic, or a deliberate regional tone) and apply it everywhere. Flag mixed registers in the same flow.
2. **Terminology.** Build a small glossary from the strings (login, account, settings, cart...) and flag the same English term translated several ways. Prefer terms users already see in major apps in their region.
3. **Machine-translation tells.** Literal word order from English, verbs in the wrong form for a button label, unnatural prepositions, and unneeded "the" calques. Ask whether a person would write this on a button; for example an unnecessary definite article ال copied from an English "the".
4. **Plurals.** Arabic has six plural categories in CLDR (`zero`, `one`, `two`, `few`, `many`, `other`). Check that strings with counts use a real plural mechanism (ICU MessageFormat, `Intl.PluralRules("ar")`) and not `"{n} item(s)"` or an English-style singular/plural switch. Verify with `new Intl.PluralRules("ar").select(n)` for n = 0, 1, 2, 3, 11, 100 (tested in Chrome 156: zero, one, two, few, many, other).
5. **Gender and addressing.** Arabic verbs, adjectives, and the second person are gendered. Check how the product addresses the user, and prefer wording that avoids assuming gender where a neutral phrasing exists. Flag where the design needs a user-gender setting.
6. **Numbers, dates, units.** Confirm the numeral system and calendar match the audience (see `arabic-typography`). Do not hardcode date formats in strings.
7. **Placeholders and variables.** Check that `{name}` and `%s` placeholders are all present, in a sensible order, and not splitting a phrase that has to agree in gender or number.
8. **Length and layout.** Arabic strings can be longer or shorter than the English source; check truncation and button widths.
9. **Errors and tone.** Error messages should say what happened and what to do next, without blaming the user, and without literal English idioms.
10. **Punctuation.** Use the Arabic comma `،`, the Arabic question mark `؟` and semicolon `؛` consistently, and check how they sit next to Latin text (see `bidi-text-bugs`).

## Output

A table: `key / current text / issue / suggested text / confidence`. Mark suggestions you are unsure about so a native reviewer can decide, and end with the glossary you inferred.

## Limits

This is a first-pass review. Anything customer-facing, legal, medical, or religious should be read by a qualified native speaker before release.
