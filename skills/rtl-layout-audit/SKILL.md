---
model: sonnet
name: rtl-layout-audit
description: Audit HTML/CSS/React/Tailwind code for right-to-left (Arabic, Hebrew, Persian, Urdu) layout bugs and fix them. Use when the user mentions RTL, Arabic UI, mirrored layout, or when a UI must support both LTR and RTL.
---

# RTL layout audit

Goal: find the places where a layout silently assumes left-to-right, and replace them with direction-neutral code. Report findings first, then fix only what the user approves.

## Steps

1. **Direction is declared.** The `<html>` element (or the component root) has `dir="rtl"` and a matching `lang` (`ar`, `he`, `fa`, `ur`). Direction must come from the locale, not be hardcoded per page.
2. **Search for physical properties** and flag the ones that should follow the reading direction (suggest the logical equivalent). Leave alone: centering patterns such as `left: 50%; transform: translateX(-50%)` (converting only the offset to `inset-inline-start` moves the element off-center in RTL), symmetric pairs such as `left: 0; right: 0` or `margin-left: auto; margin-right: auto`, and layouts that are meant to stay physical. The table below assumes horizontal text.

| Physical (check intent) | Logical (works in both) |
|---|---|
| `margin-left` / `margin-right` | `margin-inline-start` / `margin-inline-end` |
| `padding-left` / `padding-right` | `padding-inline-start` / `padding-inline-end` |
| `left: 0` / `right: 0` | `inset-inline-start: 0` / `inset-inline-end: 0` |
| `text-align: left` | `text-align: start` |
| `float: left` | `float: inline-start` |
| `border-left` | `border-inline-start` |
| `border-top-left-radius` | `border-start-start-radius` (equal only in LTR; in RTL the top-left corner is `border-start-end-radius`) |

   Tailwind: prefer `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `rounded-s-*`, `rounded-e-*` over `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`. Most of these logical utilities arrived in Tailwind v3.3 (`text-start` and `text-end` may be older). Tailwind's v4.3 announcement says `start-*` / `end-*` still work but are deprecated in favor of `inset-s-*` / `inset-e-*`; check the docs for your version.
3. **Flex and grid.** `flex-direction: row` follows the document direction automatically, so `row` already mirrors in RTL. Do not add `row-reverse` (or a `[dir="rtl"]` override) to mirror a row, because that flips it back. `row-reverse` also follows direction, so one written on purpose for a specific visual order keeps its meaning in both directions; test it.
4. **Transforms and animations.** `translateX(...)`, `rotate(...)`, slide-in animations, and drawers need a direction factor, for example a CSS variable `--dir: 1` / `-1`, or overrides. Prefer `:dir(rtl)` (Chrome/Edge 120+, Safari 16.4+, Firefox 49+; in older browsers the whole rule is dropped, so check your support range). A selector like `[dir="rtl"] .x` mis-handles nested `dir="ltr"` sections, which `:dir()` handles correctly.
5. **Icons.** Mirror icons that express direction or progress: back/forward arrows, chevrons, "send", list indents, progress bars. Do **not** mirror: logos, clocks, checkmarks, numbers, or icons of real objects (Apple's RTL guidelines). Media play/pause controls are usually left unmirrored (Mozilla, legacy Material guidance), but some design systems mirror them, so decide once per product and keep it consistent.
6. **Scroll and carousels.** Horizontal scroll starts at the right edge in RTL. Check `scrollLeft` logic (in current Chromium, tested with Chrome 156, `scrollLeft` is `0` at the start edge and goes negative toward the end; older Chromium (before about v85 to v86) used a different sign convention, so do not hard-code signs and test the browsers you support) and prev/next button meaning.
7. **Third-party widgets.** Date pickers, charts, tables, and sliders often need an explicit RTL option. Test each one.
8. **Forms.** Inputs holding LTR data (email, URL, phone, code) get `dir="ltr"` and `text-align: start`; free text gets `dir="auto"`. A `dir="ltr"` input with an Arabic placeholder left-aligns the placeholder, so check how it looks.

## Output format

List each finding as `file:line — what breaks — suggested change`, grouped by severity (breaks layout / cosmetic). End with what could not be verified without running the app in a browser.

## Rules

- Never claim a layout "works in RTL" without rendering it. Say what was checked by reading code versus by viewing it.
- Do not change visual design beyond direction handling.
