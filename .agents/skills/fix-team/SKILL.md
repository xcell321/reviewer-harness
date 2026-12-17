---
name: fix-team
description: 'Run an 11-agent fix — 8 domain fixers (audit-team''s eight areas; the backend fixer also applies ub-mode, and the frontend fixer also applies design-taste-frontend, ui-ux-pro-max, and vengeance-ui) plus ub-mode, superpowers, and a verification agent — over an audit report''s findings, each applying the relevant skills, fix-only, no new features. The fix plan is written first and approved by the user; the verification agent runs last. Merged verification with the coordinator; the user picks what to fix.'
---

## Skill: Fix Team (fix-team)

### Purpose

Fix an audit report's findings with eleven agents in a fixed order: a superpowers agent writes the fix plan first and holds the gate until the user approves it, nine domain and area fixers then fix in parallel, and a verification agent runs last and fixes what verification catches. It prevents feature creep and unverified fixes — fix-only, every fix backed by the finding's file:line and test or build evidence.

### When to use

When to use: the user asks for a fix team, a fix run, or "/fix-team" on an audit report — or after an audit-team run, to fix what it found. Always fix-only: fixers fix the audit's findings, never add features, never redesign.

| Trigger | Example |
| --- | --- |
| The user asks for a fix team or a fix run on an audit report | "Run /fix-team on this audit report" |
| An audit-team run has finished and the user picked findings to fix | "Fix the Blockers and Warnings I picked" |
| A previous fix round needs its fixes re-verified | "Verify the fixes from the last round" |

Do NOT use when: no audit report exists yet or the findings still need to be found — `audit-team` owns the report-only audit. Planning a new feature belongs to `brainstorming` and `writing-plans`, not to a fix run.

### Rules

Every rule below is built from the harness's own skills (cited per agent) and from the fix pattern proven on the Community Pantry repo (fix rounds 4, 5, 5.1, 6, 7 — each fixed what the audit found, with central re-verification). If a rule doesn't apply, say why.


- Superpowers plan first, user approves (hard gate), nine fixers parallel, verification last; coordinator merges and re-verifies centrally.
- Fix-only: only findings the user picked, each with file:line and test/build evidence; no new features, no redesign.

### Reference files (open only when needed)

The detailed playbook is split into files next to this one. Open a file only when its trigger applies; the core rules above always apply.

| File | Open it when |
| --- | --- |
| `references/team.md` | you need the eleven agents, their order, and which skills each applies. |
| `references/agent-briefs.md` | you are writing any agent's brief — copy the matching brief. |
### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Target commit + audit report verified (agents fixed the right code, from real findings)
- [ ] Fix plan written (writing-plans) and approved by the user before any fix
- [ ] All eleven agents ran in their order (superpowers first, nine fixers parallel, verification last), each read its skills first
- [ ] Every fix has finding file:line + test/build evidence; no feature added, nothing fixed that the user did not pick
- [ ] Coordinator re-ran the gates centrally (tests, build, lint, typecheck, PGlite/Deno where they apply) — exit codes checked, not just pass counts
- [ ] Regressions from the previous round re-checked and called out first
- [ ] Push manifest prepared (NUL-delimited, trailing NUL, count verified); nothing pushed
- [ ] Report in simple English, technical detail exact
- [ ] Chat report is summary lines only (counts, gate results, pending); per-fix evidence in the report file; execution silent except the approval gate, blockers, and the final summary

### Examples

**Do:** for one picked finding, write the failing test first, watch it fail for the expected reason, make the smallest fix that turns it green, and report the finding's file:line with the test output.

**Do not:** add a feature, redesign, or fix a finding the user did not pick while fixing the ones they did.

### Sources

- OWASP Top 10 (owasp-top10, api-security): https://owasp.org/www-project-top-ten/
- Node.js best practices (nodejs-quality, incl. its merged backend-performance and devops-basics sections): https://github.com/goldbergyoni/nodebestpractices
- System Design Primer (system-design): https://github.com/donnemartin/system-design-primer
- Front-End Checklist (frontend-performance): https://github.com/thedaviddias/Front-End-Checklist
- GSAP / GreenSock (motion-design): https://gsap.com/
- 12 API security rules reel (api-security): Code Crack — "12 API Security Rules"
- 10 UX states reel (ux-edge-states): Strategy Fox — "10 UX States"
- Clean Code (safe-editing, ub-mode): Robert Martin — *Clean Code*
- ub-mode skill (source): https://github.com/unclebob/ub-mode
- Vengeance UI (vengeance-ui): https://github.com/Ashutoshx7/vengeance-ui
- Superpowers (brainstorming, writing-plans): https://github.com/obra/superpowers
- verify_before_done (incl. its merged verify_provider_claims and verify_publish_install_surface sections), instruction_registers: reviewer-harness skills, distilled from the user's recurring work (daily skill-review loop) — no external source

### Changelog

- 1.4.0 (2026-12-18) — Split into a core SKILL.md plus `references/` files that load on demand; content moved unchanged, plus a short core-rules summary and a reference index.

- 1.2.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.1.0 — 2026-12-16 — Output trim only: per-agent action logs are no longer reported (commits are the record), the merged chat report is counts + gate results + pending with per-fix evidence in the report file, and rule 11 adds silent execution. Execution is silent by default and code is shown only when something was actually fixed or added; full detail on explicit request. No working rule, verification, or evidence requirement was weakened. Reason: repeated execution text and verbose reports cost too many tokens.
- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/agent-briefs.md`
- `references/team.md`

Find them in a `references/` folder next to this skill: `.claude/skills/fix-team/`, `.agents/skills/fix-team/`, `.cline/skills/fix-team/`, or `skills/*/fix-team/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
