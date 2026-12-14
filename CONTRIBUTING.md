# Contributing

Thanks for helping. Small, concrete contributions are the most valuable.

## Good first contributions

- A real RTL, bidi, or Arabic typography bug you hit, with a minimal reproduction and the fix.
- A correction to a rule in a `SKILL.md` file, with a source (specification, browser documentation, or a tested example).
- A new check for an existing skill, or a translation of the README.
- Test strings for the `bidi-text-bugs` and `arabic-ui-copy-review` skills.

## Pull requests

1. Open an issue first for new skills or large changes.
2. Keep each skill focused on one job, with a clear trigger in its `description`.
3. State what you verified and how. Do not claim a fix works in a browser or PDF engine you did not test.
4. Keep the writing plain and specific. No marketing language.

## Skill format

Each skill lives in `skills/<name>/SKILL.md` with `name` and `description` in the frontmatter. The description decides when Claude loads the skill, so say what it does and when to use it.

By contributing you agree your work is released under the MIT license.
