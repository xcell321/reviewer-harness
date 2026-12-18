# Changelog

## 1.32.0

- `reviewer remove [--dry-run]`: uninstall the harness from a project — deletes only provably generated files (manifest hash / exact content), restores `.pre-harness` originals, keeps edited files, memory notes, and config (as `harness.config.json.pre-harness`).
- Full harness gitignore: init/sync ensure every generated path (instruction files, bundles, commands, config, manifest, memory, installed skills, .pre-harness/.bak) is gitignored in user projects — the harness stays local-only on push. `.github/workflows` stays committable.

## 1.31.0

- Instruction files 10/10 text: distinct skill triggers, protected patterns .env* *.pem *.key .npmrc (detected names listed, never read).
- Evals: evals/rules 13 tempt/skill-value tasks + honest SCORES.md (not run yet); sessions checklist + CI workflow paste doc (need user PC/browser).

## 1.30.0

- No .bak files: init/sync never write .bak copies. Harness-owned files regenerate cleanly (manifest hash); a user file is preserved only as .pre-harness.
- Instruction files 9.3 (rule 5 memory read, check note, clearer triggers), .bak gitignore in user projects, removed-skill orphan sweep.

## 1.29.0

- Removed safe-editing + no-hallucination skills (43 -> 41); rules 1-2 already cover them always-on.
- Instruction files: plain trigger hints, skills-apply-to-reviewed-project line, repeats cut.
- `npm run check` fails when a protected generated instruction file was hand-edited (manifest hash).

## 1.28.0

- Project-aware instruction files: auto-detected commands, structure, and boundaries (protected paths, no secrets).
- Skill index lists name + short trigger, filtered to enabled/profile skills.
- Validation rules merged; instruction files stay under 3KB.

## 1.27.0

- Lazy skills for all runtimes; instruction files ~704KB to ~2.5KB.
- Landing page moved to its own repo (reviewer-harness-landing).
- .bak files untracked (28 to 0) with a guard test; unchanged files no longer rotate .bak.
- Big skills split into core (<=8KB) + references/: rea, nodejs-quality, motion-widgets, system-design, fix-team, database-migration.
- Packaging gate: references/ verified inside the npm tarball.
- ownerAgent metadata on all 43 skills; validate enforces it.
- Profiles: `reviewer init --profile minimal|web|backend|full`.
- Evals: 6 tasks + scoring sheet in evals/; skill-trigger prompts (3 per skill).
- Database skills deepened with engine-specific rules from official docs.

## 1.26.0

- Lazy skills for Claude Code, OpenCode, Gemini, Cline; user-file protection on init/sync/remove.
