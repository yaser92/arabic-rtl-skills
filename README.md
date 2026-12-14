# arabic-rtl-skills

Skills for [Claude Code](https://claude.com/claude-code) that help you build Arabic and right-to-left (RTL) software. Most AI coding help assumes left-to-right layouts and English copy; these skills cover the places where that assumption breaks.

| Skill | Use it for |
|---|---|
| [`rtl-layout-audit`](skills/rtl-layout-audit/SKILL.md) | Finding physical CSS properties, mirrored-icon mistakes, and direction-specific animations, and replacing them with direction-neutral code |
| [`arabic-typography`](skills/arabic-typography/SKILL.md) | Font stacks, line height, letter-spacing, numerals, and PDF font embedding for Arabic text |
| [`bidi-text-bugs`](skills/bidi-text-bugs/SKILL.md) | Scrambled punctuation, reversed numbers, and mixed Arabic/English strings in UI, PDFs, and logs |
| [`arabic-ui-copy-review`](skills/arabic-ui-copy-review/SKILL.md) | Reviewing Arabic UI text for natural wording, terminology, plurals, and gender |
| [`saudi-localization`](skills/saudi-localization/SKILL.md) | Riyal symbol and amounts, Hijri dates, mobile numbers, national ID, short address, Riyadh time and weekend, with tested helpers |

## Models

Each skill sets a `model` in its frontmatter, chosen for the kind of work it does. The override lasts for the turn the skill runs in; your session model resumes on your next prompt. If your organization's allowed-models list excludes the value, Claude Code ignores it and keeps your session model. To use your session model always, delete or change the `model:` line.

| Skill | Model | Why |
|---|---|---|
| `rtl-layout-audit` | `sonnet` | Reading CSS/HTML and applying a known checklist |
| `arabic-typography` | `sonnet` | Recommendations from established rules |
| `bidi-text-bugs` | `opus` | Reasoning through subtle bidi-algorithm behavior |
| `arabic-ui-copy-review` | `fable` | Judging wording quality in Arabic |
| `saudi-localization` | `sonnet` | Applying documented rules and tested helpers |

For a second opinion on the riskiest findings (for example a bidi diagnosis), you can also ask another model, such as Codex, to review the result independently. That is a manual step and is not configured by this repository. The model choices are a starting point and have not been benchmarked.

## Install

### Try it for one session

```bash
git clone https://github.com/yaser92/arabic-rtl-skills.git
claude --plugin-dir ./arabic-rtl-skills
```

The skills appear namespaced, for example `/arabic-rtl-skills:rtl-layout-audit`. Run `/reload-plugins` after editing.

### Load it in every session

Clone it into your personal skills folder; Claude Code loads any folder there that contains `.claude-plugin/plugin.json`.

```bash
git clone https://github.com/yaser92/arabic-rtl-skills.git ~/.claude/skills/arabic-rtl-skills
```

On Windows that folder is `C:\Users\<you>\.claude\skills\arabic-rtl-skills`. Start a new session or run `/reload-plugins`.

### Copy individual skills

Copy a folder from `skills/` into `.claude/skills/` (one project) or `~/.claude/skills/` (all projects). Copied skills are not namespaced: use `/rtl-layout-audit`.

A `/plugin marketplace add` install is not available yet because the repository has no `marketplace.json`.

Install steps follow the [Claude Code plugin docs](https://code.claude.com/docs/en/plugins/install.md); the commands above were checked against those docs but not run end to end.

The Saudi helpers have their own tests: `node --test tests/saudi.test.mjs`.

## Status

Version 0.2: an early set of skills written from established references (CSS logical properties, the Unicode Bidirectional Algorithm, CLDR plural rules). They have not yet been tested across many real projects, which is where contributions help most.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). The most useful contributions are real-world failing cases (a layout, string, or font that broke) with a minimal reproduction.

## License

MIT. See [LICENSE](LICENSE).

---

## بالعربي

مهارات (Skills) لـ Claude Code تساعدك في بناء برمجيات عربية تُكتب من اليمين إلى اليسار: تدقيق تخطيط RTL، وتنسيق الخطوط العربية، وإصلاح أخطاء النص ثنائي الاتجاه، ومراجعة نصوص الواجهات العربية، والتوطين السعودي. المشروع في بداياته، ومساهماتك في حالات الأخطاء الواقعية تفيده أكثر من غيرها.
