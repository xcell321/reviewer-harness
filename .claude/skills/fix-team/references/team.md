# The team — eleven agents

Moved unchanged from SKILL.md; open only when its trigger in the core index applies.

### The team — eleven agents

The superpowers agent runs FIRST (it writes the fix plan). The nine fixers run in parallel after the plan is approved. The verification agent runs LAST (it verifies every fix and fixes what verification catches). The coordinator is not one of the eleven — it merges, verifies centrally, and prepares the push.

| # | Agent | Harness skills it applies | What it fixes |
|---|---|---|---|
| 1 | **api-security** | api-security | Auth, RLS, RPCs, Edge Functions — fix per the 14 rules |
| 2 | **devops** | nodejs-quality (DevOps Basics section) | Docker images, graceful shutdown, health checks, logging, memory guards |
| 3 | **ux-edge-states** | ux-edge-states | Loading / empty / error / offline states, keyboard + screen-reader access, dark mode |
| 4 | **backend-performance** | nodejs-quality (Backend Performance section) | Queries, N+1, missing indexes, re-renders, Edge Function cost |
| 5 | **system-design** | system-design | Status transitions, trust boundaries, races, idempotency |
| 6 | **backend** (area) | safe-editing, debug-first, owasp-top10, nodejs-quality, rea, ub-mode | Code correctness and quality across the whole backend |
| 7 | **frontend** (area) | motion-design, frontend-performance, design-taste-frontend, ui-ux-pro-max, vengeance-ui | Real animations, render performance, visual quality, anti-slop |
| 8 | **devops** (area) | nodejs-quality (the CI guidance in its DevOps Basics section) | The live shipping path: tests, build, lint, typecheck, migrations, deploy config |
| 9 | **ub-mode** | ub-mode | Clean Code organization across the whole fix: TDD first, smallest edit, CRAP < 10, duplication ≥ 0.8 out, small ordered commits |
| 10 | **superpowers** | writing-plans, brainstorming | The fix plan first (file map, rollback anchor, bite-sized TDD tasks, each ending in a commit) + the hard gate (no fix until the user approves the plan) |
| 11 | **verification** | verify_before_done (incl. its merged provider-claims and publish-surface sections), instruction_registers, playwright-cli | The fixer at the last: re-checks every fix (defined AND called, remote evidence, publish/install surfaces) and fixes what verification catches. For fixes touching a runnable web UI, it also drives the real app with playwright-cli — a UI fix is not verified by reading code alone |

**Every agent also applies safe-editing, debug-first, no-hallucination, instruction_registers** — surgical edits only; root-cause first; every fix cites the finding's file:line + evidence; the target and action registers are named before building, and exactly one clarifying question is asked when they are ambiguous.

**The report is written in simple English** — fixes in plain, easy English; technical detail (file paths, code, SQL, test output) stays exact.

**Not applied, on purpose: clone.** Clone is a build skill (reproduce a design from a URL) — there is nothing for it to fix. Listing it as "applied" would be a label, not a real fix. If the target itself is a clone task, run `clone` separately, not inside a fix.

1. **Verify the target and the audit report before fixing.** Confirm the exact commit under fix (remote HEAD, not a stale local clone), that the tree the agents read is byte-identical to it, and that every finding being fixed has file:line + evidence. A finding without a location is not fixed — it is sent back.
   *Source: Pantry fix rounds — the local clone was stale at `8c73c5f` while remote had moved; fixes ran on a fresh snapshot of remote HEAD instead.*

2. **Superpowers first: write the fix plan, then get approval, then fix.** The superpowers agent writes the fix plan (writing-plans): file map first, rollback anchor (last-known-good SHA), bite-sized TDD tasks, each ending in a commit. Nothing is fixed until Edsiel approves the plan (brainstorming hard gate — "plan ra" means plan and WAIT). Approval covers exactly what was shown — approval of the audit report is not approval of the fix plan.
   *Source: obra/superpowers — brainstorming (HARD-GATE) + writing-plans (plan header, task structure); Pantry fix rounds 4–7 all ran audit-then-fix with his pick in between.*

3. **Spawn the nine fixers in parallel, each with its brief and its files.** Give each agent its findings, its skill list, the target commit, and the fix-only rule. No two agents edit the same file — the plan's file map assigns ownership, and the coordinator resolves any overlap before the run. The agent reads its skills first — a skill that was never read cannot take effect.
   *Source: the harness skills themselves (`skills/<category>/<name>.md`); Pantry fix rounds ran parallel fixers this way.*

4. **Fix-only, always.** Fixers fix what the audit found — nothing more. Never add a feature, never redesign, never "improve" beyond the finding ("ayaw ayoha ang dili guba" — don't fix what isn't broken). A finding the user did not pick is left alone, not fixed.
   *Source: the user's standing triage rule; Pantry rounds 4–7 fixed only what he picked.*

5. **TDD first, smallest edit, root cause.** Write the failing test before changing code; see it fail for the reason you expect; make the smallest change that makes it pass. Fix the cause, not the symptom — a guard that only hides the crash is not a fix. Reproduce the finding before fixing it.
   *Source: ub-mode (TDD, Laziness Protocol, Fix Root Causes) + debug-first.*

6. **Every fix needs evidence.** The finding's file:line + the test/build output that proves the fix. A fix without a passing test (or a stated reason an honest test is impractical) is not a fix — it is a claim. A definition with no call site is an untested change, not a fix. A pass on mocked data proves the code logic only, never the live behavior.
   *Source: no-hallucination + verify_before_done (defined AND called, re-run every affected suite, mock passes are logic-only).*

7. **Verification runs last and fixes what it catches.** The verification agent re-checks every fix against the finding, names the target and action registers before touching anything, checks provider claims and publish/install surfaces where the fix touches them, and fixes whatever the verification catches — then re-verifies its own fix. A fix that does not survive verification is not reported as done. Never present a guess as done — label untested work as untested and name what remains. Where a fix touches a web UI and the app can be run (dev server or deployed URL), verification must exercise the changed flow in a real browser via playwright-cli and attach the evidence (screenshot, snapshot, or a generated Playwright spec that passes) — code-reading alone does not verify a UI fix; if the app cannot be run, say so and label the UI fix unverified-at-runtime.
   *Source: verify_before_done (remote evidence, never present a guess as done), its merged provider-claims section (check the live source first) and publish-surface section (check each surface in order; never say live from a push alone), instruction_registers (name the registers; ask once when unsure); playwright-cli runtime evidence — adoption test 2026-11-12 (TodoMVC: CLI session → generated spec → `npx playwright test` 1 passed).*

8. **The coordinator merges, dedupes, and verifies centrally — then stops.** One merged chat report, direct to the point: counts by severity, gate results, regressions called out first, and anything pending. Per-fix evidence (finding file:line + test/build output) is kept in the report file and shown in chat only on request; code is shown in chat only for actual fixes. The coordinator re-runs the gates itself (tests, build, lint, typecheck, PGlite/Deno where they apply) — a pass count is not proof, check the exit code and the "Errors" line too. Then it prepares the push manifest (NUL-delimited, trailing NUL, count verified). It never pushes — the push is a separate decision by the user.
   *Source: Pantry fix rounds — central re-verification caught the capitalised-tag mismatch in round 6; push approvals are one-time per file.*

9. **Check regressions against the previous round.** When a prior fix round exists, re-check the findings that round claimed to fix. A fix that did not hold is a Blocker, even if it looks small.
   *Source: Pantry audit round 3 found 1 regression among otherwise-holding round-2 fixes.*

10. **Commit small and often; no reported action logs.** Agents keep working notes internally and the commits are the record — no agent dumps an action log into chat or the merged report. Full logs and per-fix evidence are shown only on explicit request. Each task ends in a small ordered commit that says why, what changed, and how it was proved. Work the code does in CRAP ≥ 10 or with duplication ≥ 0.8 is split, tested, or de-duplicated before the commit — where the crapper/dryer/mutator tools are not installed, the same thresholds are applied by manual review, and the agent says so.
    *Source: ub-mode (Commit and Push, Crapper, Dryer, Mutator) + writing-plans (each task ends with a commit); log-reporting removed per the user's direct-to-the-point output rule (2026-12-16).*

11. **Work silently; do not narrate execution.** Agents and coordinator give no step-by-step or per-file narration. Speak only at the plan-approval gate (rule 2), when a blocker or error needs attention, and in the final merged summary. A blocker/error message states only the blocker, its impact, and the decision or fix needed.
   *Source: project rule — the user's direct-to-the-point output requirement (2026-12-16); repeated execution text costs tokens*

