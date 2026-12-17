---
name: audit-team
description: 'Run an 8-agent parallel audit — 5 skill specialists (api-security, devops via nodejs-quality, ux-edge-states, backend-performance via nodejs-quality, system-design) plus 3 area agents (backend, frontend, DevOps) — over a target repo, each applying the relevant reviewer-harness skills, report-only, no edits. Merged triage with severities; the user picks what to fix.'
---

## Skill: audit-team

### Purpose

Run a report-only audit of a target repo with eight parallel agents — five skill specialists and three area agents — each applying the reviewer-harness skills for its area. It prevents unverified claims and unapproved fixes: every finding carries file, line, and evidence, is graded by severity, and stops at a merged triage report the user picks from.

### When to use

When to use: the user asks for a team audit, a full review, or "/audit-team" on a repo — or after a big fix round, to verify the fixes held and catch regressions. Always report-only: auditors read, never edit.

| Trigger | Example |
| --- | --- |
| The user asks for a team audit or a full review of a repo | "Run /audit-team on this repo" |
| The user asks for an audit after a big fix round | "Re-audit to check the fixes held" |
| A target commit needs regressions checked against the previous round | "Check whether the round-2 fixes still hold" |

Do NOT use when: the user has already picked findings and wants them fixed — `fix-team` owns fixing. A design question before anything is built belongs to `brainstorming`, and writing the implementation plan belongs to `writing-plans`.

### Rules

Every rule below is built from the harness's own skills (cited per agent) and from the audit pattern proven on the Community Pantry repo (audit rounds 1–3, round 3: 5 auditors, 65 findings, merged at `799b3b6`). If a rule doesn't apply, say why.

### The team — eight agents, in parallel

Spawn all eight at once. The first five are skill specialists (one skill each, deep); the last three are area agents (the whole backend, frontend, or DevOps area). Each agent first reads its assigned skill files in full, then audits only its area. No agent edits code, runs migrations, or pushes — report-only. Overlap between a specialist and an area agent is expected — the coordinator dedupes it.

| # | Agent | Harness skills it applies | What it checks |
|---|---|---|---|
| 1 | **api-security** | api-security | Auth, RLS, RPCs, Edge Functions — who can read/write what, via the app AND via direct API calls |
| 2 | **devops** | nodejs-quality (DevOps Basics section) | Docker images, graceful shutdown, health checks, logging, memory guards |
| 3 | **ux-edge-states** | ux-edge-states | Loading / empty / error / offline states, keyboard + screen-reader access, dark mode |
| 4 | **backend-performance** | nodejs-quality (Backend Performance section) | Queries, N+1, missing indexes, re-renders, Edge Function cost |
| 5 | **system-design** | system-design | Status transitions, trust boundaries, scale (pilot city → bigger) |
| 6 | **backend** (area) | safe-editing, debug-first, owasp-top10, nodejs-quality, rea | Code correctness and quality: surgical edits, error handling, OWASP Top 10, Node quality rules, tracing unfamiliar flows |
| 7 | **frontend** (area) | motion-design, frontend-performance, playwright-cli | Real animations (not static visuals), render performance, visual quality, runtime behavior in a real browser |
| 8 | **devops** (area) | nodejs-quality (the CI guidance in its DevOps Basics section) | The live shipping path: CI green on this exact commit, tests (pass count AND exit code AND the "Errors" line), build, lint, typecheck, migrations idempotent + re-runnable, deploy config, no secrets in the repo |

**Every agent also applies no-hallucination** — every finding cites a real file and line, and every claim about what runs or passes is backed by evidence the agent actually saw.

**The report is written in simple English** — findings in plain, easy English; technical detail (file paths, code, SQL) stays exact.

**Not applied, on purpose: clone.** Clone is a build skill (reproduce a design from a URL) — there is nothing for it to audit. Listing it as "applied" would be a label, not a real check. If the target itself is a clone task, run `clone` separately, not inside an audit.

1. **Verify the target before auditing.** Confirm the exact commit under audit (remote HEAD, not a stale local clone) and that the tree the agents read is byte-identical to it. Auditing the wrong commit produces findings about code that no longer exists.
   *Source: Pantry audit round 3 — the local clone was stale at `8c73c5f` while remote had moved; the audit ran on a fresh snapshot of remote HEAD instead.*

2. **Spawn the eight agents in parallel, each with its brief.** Give each agent its area, its skill list, the target commit, and the report-only rule in its brief. The agent reads its skills first — a skill that was never read cannot take effect.
   *Source: the harness skills themselves (`skills/<category>/<name>.md`); Pantry audit round 3 ran 5 parallel auditors this way.*

3. **Report-only, always.** Auditors never edit, fix, migrate, or push. A finding that was "fixed" by an auditor without the user picking it is not a finding — it is an unapproved change.
   *Source: harness rule #1 (edit surgically, only what the task requires) + the user's standing rule that he picks what to fix.*

4. **Every finding needs evidence.** File path + line number + what happens (or the exact error/output). A finding without a location is an opinion, not a finding — drop it or mark it unverified.
   *Source: no-hallucination (`skills/quality/no-hallucination.md`).*

5. **Grade every finding: Blocker / Warning / Suggestion.** Blocker = broken, insecure, or data-losing in real use. Warning = works today, breaks or leaks under real conditions. Suggestion = polish for later. Never inflate a Suggestion into a Blocker to make the report look serious.
   *Source: Pantry audit round 3 triage (8 Blockers, 29 Warnings, 28 Suggestions).*

6. **Check regressions against the previous round.** When a prior fix round exists, each agent re-checks the findings that round claimed to fix. A fix that did not hold is a Blocker, even if it looks small — a regression means the verification step failed, not just the code.
   *Source: Pantry audit round 3 found 1 regression (donor exact addresses readable via API again) among otherwise-holding round-2 fixes.*

7. **The coordinator merges, dedupes, and triages — then stops.** One merged report file holding every finding with its evidence; the chat report is direct to the point: counts by severity, regressions called out first, and Blockers/Warnings one line each. Suggestions and full evidence stay in the report file, shown in chat only on request; findings are not grouped by agent in chat. Overlapping findings from a specialist and an area agent merge into one. No maximal fix plan: the user picks what to fix ("ayaw ayoha ang dili guba" — don't fix what isn't broken). Never start fixing in the same run as the audit.
   *Source: the user's standing triage rule; Pantry audit rounds 1–3 were all report-only, fix was a separate decision.*

8. **Verify the verification.** The coordinator spot-checks each agent's headline claims (re-read the cited file, re-run the cited command) before the report goes to the user. A pass count is not proof — check the exit code and the "Errors" line too.
   *Source: Pantry round 2 — "70/70 tests pass" hid 1 unhandled error; the suite's exit code was the real signal.*

9. **Work silently; do not narrate execution.** Agents and coordinator give no step-by-step or per-file narration while auditing. Speak only when a blocker or error needs attention and in the final direct-to-the-point summary. A blocker/error message states only the blocker, its impact, and the decision or fix needed.
   *Source: project rule — the user's direct-to-the-point output requirement (2026-12-16); repeated execution text costs tokens*

### Agent briefs (copy into each agent's brief)

**1 — api-security agent brief:** "Audit the API security of <repo> at <commit>. Read this skill first and apply it genuinely, not as a label: api-security. Check: auth (who is the caller, really?); RLS policies (what can a stranger read/write via direct API calls, not just through the app?); RPCs and Edge Functions (auth gates, input validation, PII in prompts/logs); rate limits and abuse paths. Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line, evidence, and what breaks in real use."

**2 — devops agent brief:** "Audit the DevOps rules of <repo> at <commit>. Read this skill first and apply it genuinely, not as a label: nodejs-quality — its DevOps Basics section. Check: Docker images (lean base, COPY not ADD, non-root user, no secrets in the image); graceful shutdown (SIGTERM drains, doesn't drop in-flight work); health checks (liveness + readiness, lightweight); logging (structured, request IDs, no secrets); memory (caps, leak paths); the four golden signals. Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line, evidence, and what breaks in real use."

**3 — ux-edge-states agent brief:** "Audit the UX edge states of <repo> at <commit>. Read this skill first and apply it genuinely, not as a label: ux-edge-states. Check: every screen's loading / empty / error / offline states (no blank screens, no whole-page error cards where an inline banner fits); keyboard operability and screen-reader labels on every interactive element; dark mode (no unreadable text, no invisible controls); focus management on navigation. Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line, evidence, and what breaks in real use."

**4 — backend-performance agent brief:** "Audit the backend performance of <repo> at <commit>. Read this skill first and apply it genuinely, not as a label: nodejs-quality — its Backend Performance section. Check: queries (N+1, missing indexes on hot filters, unbounded selects); re-renders and fetch loops (effect deps on object identity, token-refresh refetch storms); Edge Function cost (per-invocation work, timeouts, retries); caching where it matters. Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line, evidence, and what breaks in real use."

**5 — system-design agent brief:** "Audit the system design of <repo> at <commit>. Read this skill first and apply it genuinely, not as a label: system-design. Check: status transitions (can a client force an illegal state?); trust boundaries (what does the client control that the server must not trust?); race conditions and idempotency (double-submit, re-invocation); scale (what breaks when the pilot grows 10× — one city today, more tomorrow?). Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line, evidence, and what breaks in real use."

**6 — backend area agent brief:** "Audit the backend of <repo> at <commit> as a whole. Read these skills first and apply them genuinely, not as labels: safe-editing, debug-first, owasp-top10, nodejs-quality, rea. Check: code correctness and quality (surgical edits, readable at a glance, separated files, no spaghetti, no hardcoded values, nothing unnecessary); error handling (no swallowed errors, no silent failures); OWASP Top 10 coverage; Node quality rules; trace unfamiliar flows end-to-end before judging them. Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line, evidence, and what breaks in real use."

**7 — frontend area agent brief:** "Audit the frontend of <repo> at <commit> as a whole. Read these skills first and apply them genuinely, not as labels: motion-design, frontend-performance, playwright-cli. Check: animations are real motion, not static visuals; render performance (no infinite fetch loops, no jank from layout-triggering animations — transform/opacity only); visual quality (no generic purple-blue gradients, no floating orbs, no identical glass cards); contrast (WCAG AA on text over gradients). When the target is a web app that can be run (dev server or deployed URL), also drive its key flows with playwright-cli — open, snapshot, walk the primary journeys — and report runtime failures (console errors, dead buttons, broken states) as findings with screenshot or snapshot evidence; if it cannot be run, say so and label the findings code-only. Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line, evidence, and what breaks in real use."

**8 — devops area agent brief:** "Audit the live shipping path of <repo> at <commit>. Read this skill first and apply it genuinely, not as a label: nodejs-quality — in particular the CI guidance in the 'Also apply' part of its DevOps Basics section. Check: CI is green on this exact commit (read the Actions/runs page, not the workflow file — a workflow file is not proof); tests really pass (pass count AND exit code AND the 'Errors' line); build, lint, and typecheck clean; migrations are idempotent and re-runnable (every CREATE has DROP IF EXISTS / IF NOT EXISTS / CREATE OR REPLACE); deploy config matches the live target; no secrets in the repo. Report-only — do not edit anything. Every finding: severity (Blocker/Warning/Suggestion), file:line or run URL, evidence, and what breaks in real use."

### Output — findings first

**Findings first.** From the moment work starts, output is the findings themselves — summary counts first, then severity, file:line, and evidence. No narration and no process talk around them; full detail stays in the report file or comes on request.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Target commit verified against the remote (agents read the right code)
- [ ] All eight agents ran in parallel, each read its skills first
- [ ] Every finding has file:line (or run URL) + evidence + severity
- [ ] Regressions from the previous round re-checked and called out first
- [ ] Merged report triaged (Blockers / Warnings / Suggestions), overlaps deduped, no fix started; chat shows counts + Blockers/Warnings one line each, full evidence in the report file; execution silent except blockers and the final summary
- [ ] Report in simple English, technical detail exact

### Examples

**Do:** report a finding as severity, file:line, and the evidence of what breaks in real use — then stop and let the user pick what to fix.

**Do not:** edit, fix, migrate, or push anything during the audit, or inflate a Suggestion into a Blocker to make the report look serious.

### Sources

- OWASP Top 10 (owasp-top10, api-security): https://owasp.org/www-project-top-ten/
- Node.js best practices (nodejs-quality, incl. its merged backend-performance and devops-basics sections): https://github.com/goldbergyoni/nodebestpractices
- System Design Primer (system-design): https://github.com/donnemartin/system-design-primer
- Front-End Checklist (frontend-performance): https://github.com/thedaviddias/Front-End-Checklist
- GSAP / GreenSock (motion-design): https://gsap.com/
- 12 API security rules reel (api-security): Code Crack — "12 API Security Rules"
- 10 UX states reel (ux-edge-states): Strategy Fox — "10 UX States"
- Clean Code (safe-editing, ub-mode): Robert Martin — *Clean Code*

### Changelog

- 1.2.0 (2026-12-16) — Findings-first output rule: from the moment work starts, output is the findings themselves (counts first, then severity, file:line, evidence) with no narration or process talk around them. Work rules unchanged.

- 1.1.0 — 2026-12-16 — Output trim only: chat report is counts + Blockers/Warnings one line each (Suggestions and full evidence in the report file, no per-agent grouping in chat), and rule 9 adds silent execution. Findings evidence standard unchanged. Execution is silent by default and code is shown only when something was actually fixed or added; full detail on explicit request. No working rule, verification, or evidence requirement was weakened. Reason: repeated execution text and verbose reports cost too many tokens.
- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

Apply this playbook to the following: $ARGUMENTS
