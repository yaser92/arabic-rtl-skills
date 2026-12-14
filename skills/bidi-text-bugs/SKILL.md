---
model: opus
name: bidi-text-bugs
description: Diagnose and fix bidirectional text bugs, where Arabic/Hebrew text is mixed with English, numbers, punctuation, URLs, or code and the display order looks wrong. Use for scrambled punctuation, misplaced parentheses, reversed phone numbers, or mixed-direction strings in UI, PDFs, and logs.
---

# Bidirectional (bidi) text bugs

The Unicode Bidirectional Algorithm decides display order from each character's direction class and the surrounding paragraph direction. Most bugs come from neutral characters (spaces, punctuation, brackets) sitting between runs of different directions, or from a wrong paragraph direction.

## Diagnose

1. **Establish the paragraph direction.** Is the container `dir="rtl"`, `dir="ltr"`, or `dir="auto"`? A wrong base direction is the most common cause.
2. **Identify the neutral characters** at the boundary between scripts (a trailing `.`, `)`, `-`, `:`, `%`). Under UAX #9, neutrals between two runs of the same direction take that direction; otherwise they take the paragraph direction, which is why a period can jump to the wrong end of a line. Characters such as `. , : - %` right next to digits bind to the number instead of behaving as plain neutrals.
3. **Reproduce with a minimal string** and the real font. Also inspect the raw characters: invisible direction marks (`U+200E` LRM, `U+200F` RLM, `U+202A`-`U+202E`, `U+2066`-`U+2069`) can already be in the data.

## Fixes, in order of preference

1. **Isolate the foreign run in markup.** Wrap LTR content inside RTL text with `<bdi>` or `<span dir="ltr">`; use `dir="auto"` on user-generated text where the direction is unknown. In CSS, `unicode-bidi: isolate` alone is not enough for LTR data: the isolated span still inherits the RTL direction (tested: phone-number groups stay reversed). Use `direction: ltr; unicode-bidi: isolate` for known LTR data, or `unicode-bidi: plaintext` when the direction is unknown.
2. **Data that is always LTR** gets `dir="ltr"` on its own element: phone numbers, emails, URLs, code, file paths, license keys, product SKUs.
3. **Plain-text contexts** (notifications, SMS, exported reports) cannot use markup. Use isolate characters `U+2066` (LRI) / `U+2067` (RLI) / `U+2068` (FSI) closed with `U+2069` (PDI), or a single `U+200F` (RLM) / `U+200E` (LRM) after the problem neutral character. The receiving app must support isolates (Unicode 6.3 or later). Add the marks only in a display or export layer and keep the stored data unchanged: the marks become part of the string, so `Number("⁦123⁩")` is `NaN`, a CSV number column turns into text, and exact-match search or `grep` misses the value. Many terminals do not implement bidi at all, so marks there do nothing or show as boxes. Document why each mark is there.
4. **Avoid the old embedding/override characters** (`U+202A`-`U+202E`) for new code; UAX #9 encourages isolates in new documents and says overrides should be avoided where possible for security reasons.

## Cases that need care

- **Parentheses and brackets** mirror in RTL runs. Do not "fix" them by swapping the characters in the data.
- **Numbers inside Arabic sentences:** a single number keeps its own left-to-right order, so do not reverse digit strings. Space-separated groups (phone numbers like `+966 55 123 4567`) are different: in an RTL paragraph the groups themselves get reordered, which is the bug the `dir="ltr"` fix addresses.
- **PDF output:** text that looks reversed or disconnected in a PDF often comes from a generator that does not shape or reorder Arabic. See the `arabic-typography` skill, "Print and PDF".
- **Concatenated strings** (`"Total: " + amount`) hide direction problems. Prefer a translated template with placeholders, so the translator controls placement.
- **Truncation and `text-overflow: ellipsis`** can cut across a direction boundary; test long mixed strings.
- **Search, copy-paste, and sorting** operate on logical order, not displayed order. Compare logical strings in tests.
- **Security:** direction-override characters can disguise file names and code (a known spoofing technique). For untrusted input (file names, usernames), stripping or flagging directional overrides is an application policy choice. Note that Unicode's UTS #55 advises tools not to prohibit these characters in source code, so do not blanket-ban them there.

## Output

Show the failing string, its logical character sequence, the cause, and the minimal fix. Note which environments (browser, PDF engine, terminal) the fix was or was not tested in.
