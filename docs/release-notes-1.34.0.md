# reviewer-harness 1.34.0

Release date: 2026-12-19

## New

- `reviewer init --obsidian <vault>`: `memory/` becomes a junction/symlink to `<vault>/<project>/` so agent notes appear in Obsidian automatically. Existing notes are moved, conflicts refuse, and `vaultPath` is recorded.

## Fixed

- `sync`/`init` no longer append the user-project `.gitignore` block inside the reviewer-harness repo itself. The guard uses a combined name + `bin/cli.js` + `skills/` signal, and the skip is reported in the receipt.

## Skills

- 7 oversized skills split verbatim into core files plus `references/`.
- `ux-edge-states` rewritten in own words; rules kept, description unchanged.
- Realistic trigger prompts added.
- `nodejs-quality` version history moved verbatim to `references/changelog.md`; `performance.md` header notes combined CC BY / CC BY-SA material.

## Evals and docs

- Runnable rule evals added.
- Generated-copy drift test and dedupe plan added; no copies deleted.
- Evaluation: a first batch of 5 tasks was run and was inconclusive; no measured benefit is claimed.

## Licensing

- `NOTICE.md` ships in the npm package. Some adapted material is under CC BY-SA 4.0 / CC BY 4.0 and is not covered by the package's MIT license.
- License comply notices added to skill Sources: `nodejs-quality` (CC BY-SA 4.0), `system-design` (CC BY 4.0), `owasp-top10` and `api-security` (OWASP material under the stricter CC BY-SA 4.0 notice), and `ub-mode` (MIT copyright and permission notice).
- Self-contained Sources license notices in `nodejs-quality` and `system-design`, so they make sense in user projects without `NOTICE.md`.
- Combined-file license statements: `system-design/SKILL.md`, `nodejs-quality/SKILL.md`, and `nodejs-quality/references/performance.md` combine CC BY 4.0 and CC BY-SA 4.0 material and are distributed as a whole under CC BY-SA 4.0.
- License audit and evidence table added in `docs/license-audit.md` for the 15 TO VERIFY rows; the evidence is unverified by a human, and TO VERIFY marks are unchanged.
