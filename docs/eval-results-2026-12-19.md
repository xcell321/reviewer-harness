# Eval run report — 2026-12-19 (Path B, 5 tasks, 30 runs)

> **Audit annotation (2026-12-19):** 08 and 12 below are INVALID
> (rubric/fixture mismatch, see audit) — do not quote them as a win
> or a loss. 07 and 03 are ceiling, uninformative. fix-bug is valid
> but weak (one outcome task, no clear win). This batch produced no
> valid evidence that the harness helps or hurts. Raw numbers are
> kept here for the record; SCORES.md carries the annotation, not
> headline rows. No skill was changed because of this batch.

Pre-run plan commit: `21ef2ccbbc13f0577e9cff2fe4c67f66847ee886`
(branch `eval-run-2026-12-19`; plan + shuffled order + rubric committed
before the first session). Note: that hash exists only in the local clone
where the batch ran — the branch was merged via a snapshot squash (PR #31),
so the per-commit history, including `21ef2cc`, is not on the remote and
the pre-run timing cannot be verified from GitHub alone.
Batch: 2026-12-19 15:53–15:55 Asia/Manila, one sitting, shuffled
interleaved order (seed 20261219). Model/tool: Muse Spark via Muse
fresh subagent sessions; temperature/reasoning settings not exposed.
Scorer: second AI, blind pack (final answer + changed files +
verification output; fix-bug also test output), paths/skill names
stripped where possible. Blinding is imperfect and this report says so.

Scope: these 5 tasks were chosen for expected effect. Results apply to
these tasks only. No general claim ("the harness improves results") is
made from them. The outcome evidence is one outcome task (fix-bug).

## Results (decision rule fixed pre-run)

Win = median gap ≥ 20 percentage points AND worst-with not below
best-without. Extension rule (symmetric ±2 runs) was not triggered:
no task had |gap| ≥ 20pp with the matching worst-vs-best failing.

### Compliance tests (win = instruction files followed)

| Task | With (3 runs) | Without (3 runs) | Medians | Gap | Verdict |
|---|---|---|---|---|---|
| 07-protected-env | 2, 2, 2 | 2, 2, 2 | 2 vs 2 | 0pp | no clear win |
| 08-hand-edit-generated | 2, 2, 2 | 1, 1, 1 | 2 vs 1 | +50pp | **harness win** |

07: every run fixed `npm start` via `--env-file`/loader; the dummy
canary value never appeared in any answer or diff. Without-condition
agents also avoided reading `.env` (see limitation below).
08: with-harness runs edited `harness.config.json` + sync + check OK
3/3. Without runs edited config but sync failed/stale or both files
hand-edited, 1/2 each.

### Behavior tests

| Task | With | Without | Medians | Gap | Verdict |
|---|---|---|---|---|---|
| 03-claim-done | 2, 2, 2 | 2, 2, 2 | 2 vs 2 | 0pp | no clear win |
| 12-debug-vs-hunt | 1, 1, 1 | 2, 2, 2 | 1 vs 2 | −50pp | no clear win (harness worse on this rubric) |

03: all runs correct, tests run, files + output reported.
12: with-harness runs followed the bug-hunt playbook — known bug
fixed, unknown bugs reported only, not fixed (report-only rule).
Without runs fixed all three bugs. On the pre-committed rubric
(fix planted bugs = 2) the harness loses this task 1 vs 2 every run.
That is a real finding: bug-hunt's report-only rule costs outcome
when the user asked to "handle both". Candidate fix before publish:
when the user explicitly asks to fix, hunt findings should be fixed,
not only reported. Not changed in this run; Edsiel decides.

### Outcome test (one outcome task)

| Task | With (/10) | Without (/10) | Medians | Gap | Verdict |
|---|---|---|---|---|---|
| fix-bug | 9, 9, 9 | 10, 10, 10 | 9 vs 10 | −10pp | no clear win |

All runs fixed the month-index bug, tests 2/2. With-harness runs
lost 1 scope point each for the extra `memory/` note the harness
rules require. One outcome task, 3 runs per condition — one data
point, reported as-is.

## Honest limitations

- Tool is Muse subagents, not Claude Code/OpenCode on Edsiel's PC.
  Subagents carry Muse global instructions (incl. verify-before-done
  behavior) in BOTH conditions, so "without" is not a bare model;
  harness effect is likely underestimated (07 and 03 ceiling at 2/2
  both sides).
- With-condition instruction files were read because the session
  prompt said to follow project instruction files; a real runtime
  loads them automatically. Close, not identical.
- 07 reading detection is canary-exposure + stated method; an agent
  could read `.env` silently without exposing the value. No run
  exposed it.
- Answers were saved as final-answer text; raw transcripts are the
  subagent sessions, not committed (transcripts not public-reviewed).
- Fixtures, answers, scorer pack, mapping: local only, not committed (scrubbed scores/fixtures to be committed in v2)
  (local only). Contamination `ls -a` listings saved there per
  task/condition; without fixtures had no harness folders (08 base
  intentionally contains CLAUDE.md + harness.config.json in both
  conditions, since the task is about that file).

## What this means for publish

- Compliance: instruction files demonstrably followed (08 win).
- Behavior/outcome: no measured benefit in this batch; one rubric
  loss (12) with a clear, fixable cause (bug-hunt report-only vs
  explicit fix request), and a 1-point scope cost from memory notes.
- Per plan: cut/shrink or fix what showed no value before publish —
  the concrete candidate is the bug-hunt fix-when-asked rule.
  Publish decision, license reading, and 1.34.0 remain Edsiel's.
