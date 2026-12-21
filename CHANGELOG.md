# Changelog

## Unreleased

- Core rule 1 is now the smallest-complete-change ladder (skip unneeded work; reuse codebase, standard library, then installed deps; deletion beats addition; never cut validation/security/accessibility), distilled in own words from DietrichGebert/ponytail (MIT). Rules 1-2 merged into one ladder rule (6 -> 5 rules); instruction files stay within the 3 KB budget.

## 1.34.1 - 2026-12-19

- Eval results doc: prose under rows 08 and 12 now matches the audit banner (both INVALID; no win, no bug-hunt conclusion drawn).
- Guard: `reviewer validate` warns when the rendered instruction file is within 5% of its 3 KB budget, and tests assert repo + fresh-init files fit with skill triggers intact; the check-claim test now reads package.json scripts.
- Fix: the "done" gate now requires both the test command and the check command; generated instruction files no longer claim `npm run check` runs tests + validate.
- Removed the duplicate root `ROADMAP-sauron-grade.md` (byte-identical to `docs/ROADMAP-sauron-grade.md`; nothing linked to the root copy).
- Doc corrections: dedupe-plan numbers re-measured; eval results rows 08 and 12 marked INVALID in the tables, matching the audit banner.

## 1.34.0 - 2026-12-19

- Headroom fix: nodejs-quality version history moved verbatim to `references/changelog.md` (SKILL.md 8,191 -> 7,623 B, version 1.3.5); performance.md header notes combined CC BY / CC BY-SA material. Rules, descriptions, notices unchanged; TO VERIFY marks unchanged.

- Combined-file license statements: NOTICE.md now states that system-design/SKILL.md, nodejs-quality/SKILL.md and nodejs-quality/references/performance.md combine CC BY 4.0 and CC BY-SA 4.0 material and are distributed as a whole under CC BY-SA 4.0; the two skills carry the same statement in Sources; notice test guards it. Rules and descriptions unchanged; TO VERIFY marks unchanged.

- Self-contained Sources license notices in nodejs-quality and system-design (per source: name, fetched license, link, adapted, MIT carve-out) so they make sense in user projects without NOTICE.md; NOTICE.md now says the evidence files live in the source repository only and lists mentions-only files; notice tests extended (source-naming files must be listed, listed references must exist). Rules and descriptions unchanged; TO VERIFY marks unchanged.

- NOTICE.md added and shipped in the npm package: adapted CC BY-SA 4.0 / CC BY 4.0 material (nodejs-quality, system-design, owasp-top10, api-security rules 13-16, refactor in part) is carved out of the package MIT license; OWASP noticed under the stricter CC BY-SA 4.0; notice-line test added. Rules unchanged; THIRD_PARTY_NOTICES TO VERIFY marks unchanged.

- skills: license comply notices added to Sources (nodejs-quality CC BY-SA 4.0 adapted/share-alike, system-design CC BY 4.0 adapted, owasp-top10 + api-security OWASP attribution/adapted under CC BY-SA 4.0 (stricter notice), ub-mode MIT copyright + permission notice). Rules unchanged; THIRD_PARTY_NOTICES TO VERIFY marks unchanged pending Edsiel verification.

- skills: ux-edge-states rewritten in own words (rules kept, description unchanged); license evidence table added to docs/license-audit.md (unverified by a human).

- fix: `sync`/`init` no longer append the user-project .gitignore block inside the reviewer-harness repo itself (combined name + bin/cli.js + skills/ signal); skip is reported in the receipt.

- `reviewer init --obsidian <vault>`: memory/ becomes a junction/symlink to `<vault>/<project>/` so agent notes appear in Obsidian automatically; existing notes moved, conflicts refuse, vaultPath recorded.

- Tasks 1-5 quality round: realistic trigger prompts; runnable rule evals (a first batch of 5 tasks was run and was inconclusive; no measured benefit is claimed); license audit for 15 TO VERIFY rows; generated-copy drift test + dedupe plan (no copies deleted); 7 oversized skills split verbatim into references/.

## 1.33.1

- SECURITY.md matches code (supported version, .pre-harness backup, reviewer check limits); scanner adds GitLab, Hugging Face, Google OAuth token patterns with tests.

## 1.33.0

- Enforcement hardened: protected check fails closed (missing manifest), hashes skill playbooks, secret-pattern files (.env*, *.pem, *.key, .npmrc) fail by name; new `reviewer check` command in generated Commands.
- README accuracy (counts from code), scale-limit/how-built moved to docs/CHANGELOG, THIRD_PARTY_NOTICES.md (unconfirmed licenses marked TO VERIFY).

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

## 1.25.0

- Lazy skills for Claude Code (instruction file ~704KB to ~2.7KB); user-file protection.

## How it was built (the lessons)

1. ✅ Scaffold — CLI + master config + adapter pattern
2. ✅ Sync engine — dry-run, .bak backup, idempotent
3. ✅ Guardrails — `validate` command + secret scanning + sync gate
4. ✅ Skills system — `skills add/list/remove`
5. ✅ Sub-agents and slash commands — `agents add`, `commands add`
6. ✅ Polish and publish — v1.0.0, LICENSE, publish-ready for GitHub/npx
7. ✅ v1.1.0 — all-English repo, validate-and-report rule, self-governing repo, modular skills, one-liner installers, Docker
8. ✅ v1.14.0 — the working peak: 27 skills (audit-team + fix-team, ub-mode, design-taste-frontend, ui-ux-pro-max, vengeance-ui, brainstorming, writing-plans, verification skills), Qoder as 8th runtime, system-design, nodejs-quality, all fix rounds verified WORKS, CRLF frontmatter fix (Windows sync without manual LF conversion), --help/--version flags fixed
9. ✅ v1.15.0 — 22 pre-tested commits merged, CI on GitHub, full 27-skill re-test (every skill graded WORKS/PARTIAL with evidence)
10. ✅ v1.15.1 — audit fix round F1–F8: vendored design libraries shipped with the harness, durable version tests, suite green on a fresh clone
11. ✅ v1.16.0 — playwright-cli skill (28 skills): real browser testing for coding agents
12. ✅ v1.17.0 — init v2: one command sets up everything — project detection (name, stack, goal, real validation commands) → adapted config → all skills, agents, commands → seeded memory → sync, with a receipt; re-running init refreshes instead of overwriting
13. ✅ v1.17.1 — less hassle edition: brainstorming hands off to writing-plans automatically after design approval, and the skills are organized into 8 category folders — in the harness and mirrored in every project it sets up
14. ✅ v1.18.0 — house-template edition: all 34 skills retrofitted to one house template (Purpose, When to use, Rules, Validation gate, Examples, Sources, Changelog) with per-skill SemVer versions, a template validation gate in `validate` and CI, the upstream database clones and merges landed, and every skill in folder layout
15. ✅ v1.19.0 — knowledge graph edition: the `graph` command (ported from iging/sauron's engine, MIT) maps any codebase into graph.json + graph-report.md + graph.html — dependencies, circular imports, god modules — across 11 languages, zero dependencies
16. ✅ v1.20.0 — audit fix edition: the harness audited itself (78 findings) and fixed every non-deferred one — sync can no longer delete hand-written files or escape the project through symlinks, removed skills stay removed, the graph visualizer is truly standalone (vis-network vendored, zero network requests) and XSS-safe, the import parser no longer hangs on minified files, and the sync↔skills import cycle is dissolved (the repo's own graph now reports 0 cycles); suite 106 tests
17. ✅ v1.21.0 — client-trust edition: api-security grows from 14 to 17 rules (skill v1.1.0) with a "Never trust the client" section — public env-prefix secrets (`VITE_` / `NEXT_PUBLIC_`), mass assignment + server-side checkout pricing, and Row Level Security as the authorization layer — every rule source-cited (OWASP API3:2023/API8:2023, Vite, Supabase and PostgreSQL docs) and effect-tested baseline-vs-new against a seeded vulnerable sample
18. ✅ v1.22.0 — short-command edition: the CLI answers to `reviewer` (a second bin name; `reviewer-harness` keeps working), and the long subcommands gain short forms — `check` for `validate`, `cmd` for `commands`, `ls` for `list`, `rm` for `remove` — so `reviewer memory init` replaces `reviewer-harness memory init`
19. ✅ v1.23.0 — second-brain edition: the memory grows Graphify/ICM wings — frontmatter + EXTRACTED tags + REPORT.md audit (Phase 1), agent-proposed INFERRED edges with confidence, communities and surprising connections via the new `memory-inferred-edges` skill (Phase 2), a `reviewer context "<question>"` retrieval command that walks the graph within a token budget so the AI reads ~5 notes instead of the whole memory (Phase 3), ICM-lite stage folders (00-inbox → 01-active → 02-decisions → 03-archive) with CONTEXT.md contracts (Phase 4), and a read-only Obsidian bridge via config `vaultPath` (Phase 5). Plus the new `refactor` skill (36 bundled skills): a Fowler-grounded, approval-gated reorganization pass whose report is a folder tree + moves table
20. ✅ v1.24.0 — code-first edition: the new `bug-hunt` skill (43 bundled skills) hunts bugs with 4 category Hunters in parallel, merge/dedupe, an adversarial Skeptic, and a final Referee (adapted from danpeg/bug-hunt, MIT; effect-tested on a real project: 108 raw findings → 77 confirmed bugs); every skill's output is trimmed to Edsiel's rule — work maximized, text minimized, silent execution, code shown only when something was actually fixed or added, and from the moment work starts the output is code, not talk (coding skills must output code; findings/artifact skills output the findings/artifact); branding names reviewer-harness as Edsiel's own harness with upstream kept as reference
