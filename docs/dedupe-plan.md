# Dedupe plan — generated skill copies (Task 4, investigate only)

Measured 2026-12-19, v1.33.1 tree (`git ls-files` = 666 total, not ~1,047):

| Folder | Tracked files | Bytes | Contents |
|---|---:|---:|---|
| `.agents/` | 66 | 724,458 | 41 skill bundles + 25 reference files |
| `.claude/` | 112 | 1,245,463 | 41 bundles + 25 references + 43 commands + agents/settings |
| `.cline/` | 66 | 724,458 | 41 bundles + 25 references |
| `.github/` | 67 | 726,596 | 41 bundles + 25 references + 1 workflow (keep) |
| `.qoder/` | 66 | 724,458 | 41 bundles + 25 references |
| `.opencode/` | 47 | 523,802 | instructions + 43 commands + agents |
| `skills/` (source) | 69 | — | 41 SKILL.md + 25 references + 3 library data files |

## How generation works

- `lib/sync.js` stages bundles per adapter `skillBundleDir()`:
  `.agents/skills` (opencode/gemini/freebuff/antigravity, deduped),
  `.claude/skills`, `.cline/skills`, `.github/skills`, `.qoder/skills`.
- Bundle `SKILL.md` = `skillBundleContent()` (intentional transform:
  name+description frontmatter, body, reference list), references verbatim.
- Commands (`.claude/commands`, `.opencode/commands`) =
  `skillCommandContent()` per skill, plus `explain`/`review` from
  `commands/` via `bundledCommandContent()` (init/addCommand, not sync).
- `design-taste-frontend/library/*` is source-only; sync never copies it.
- For user projects, `lib/gitignore.js` already gitignores all of these
  folders. This repo commits them for dogfooding: opening the repo in any
  runtime works with zero setup, and CI/protected-check hashes them.

## Drift test

`tests/drift.test.js` compares every generated bundle/command/reference
against the generator output from `skills/`, and fails on missing,
drifted, or extra files. First run was red: `explain`/`review` commands
in `.claude` + `.opencode` were stale (review missing the simple-English
line). Fixed by regenerating with `addCommand`, never by hand.

## Options (deletion needs Edsiel approval — not done here)

1. **Keep committed (recommended for now):** zero-setup dogfooding in all
   runtimes; drift test makes staleness a test failure. Cost: ~4.7 MB of
   generated files and large sync diffs.
2. **Gitignore + generate on clone:** add the `lib/gitignore.js` patterns
   to this repo's `.gitignore`, delete tracked copies, document
   `node bin/cli.js sync` after clone. Breaks: fresh clone has no skills
   in any runtime until sync; protected-check/manifest flow changes;
   `.github/workflows` must stay tracked.
3. **Keep one copy (`.agents/skills`):** runtimes that read the open
   standard work; Claude/Cline/Copilot/Qoder lose native discovery.

Recommendation: option 1 until a release where clone-and-sync is
documented and tested; then option 2 as its own round.
