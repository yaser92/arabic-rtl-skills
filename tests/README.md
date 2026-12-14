# Browser fixture

`fixture.html` is a small RTL page that measures a few claims made in the skills. It is a manual check, not an automated test suite.

Run it from a local server (some tools block `file://` pages from running scripts):

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory tests
```

Open `http://127.0.0.1:8000/fixture.html`; the results appear in the page and in `window.__R`.

## Expected results (recorded in Chrome 156 and Edge 157, Chromium)

| Key | Expected |
|---|---|
| `margin_broken_gap` / `margin_fixed_gap` | `0` / `16` |
| `pos_broken_on_right` / `pos_fixed_on_right` | `false` / `true` |
| `align_broken_text_on_right` / `align_fixed_text_on_right` | `false` / `true` |
| `phone_plain_order_ltr_to_right` | `4567 123 55 966` (groups reversed) |
| `phone_dirLTR_order`, `phone_bdi_order` | `966 55 123 4567` |
| `plural` | `0:zero 1:one 2:two 3:few 10:few 11:many 99:many 100:other 101:other 102:other` |
| `num_ar_SA`, `num_ar_EG` | Arabic-Indic digits |
| `num_ar` | Western digits |
| `scroll_after_set_minus50` | `-50` (negative `scrollLeft` accepted in RTL) |

Other browsers and versions may differ; the fixture does not check letter-spacing joins visually (it only records widths).

The phone number in the fixture is a made-up example.
