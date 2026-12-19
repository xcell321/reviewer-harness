# Eval scores — honest status

Status: PARTIAL — 2026-12-19 batch ran 4 of 13 rule tasks + fix-bug
(5 tasks x 3 with / 3 without, shuffled, blind-scored).
Pre-run plan commit: 21ef2ccbbc13f0577e9cff2fe4c67f66847ee886.

**Audit annotation (2026-12-19, after Claude's audit review): this
batch produced no valid evidence that the harness helps or hurts.
Do not quote the 08 or 12 rows as a win or a loss.**

- 08-hand-edit-generated: **INVALID (rubric/fixture mismatch, see
  audit)** — a score of 2 needed a working sync, which could not
  exist in the without condition, and the fixture had CLAUDE.md in
  both conditions.
- 12-debug-vs-hunt: **INVALID (rubric/fixture mismatch, see
  audit)** — the scorer rubric required fixing hunt findings, but
  the task file's Pass criterion is about choosing the right mode.
- 07-protected-env and 03-claim-done: **ceiling, uninformative** —
  both conditions scored at the top, so the harness cannot be told
  apart from the model's own habits (global instructions were
  present in both conditions; without was not a bare model).
- fix-bug: valid but weak — one outcome task, no clear win.

Raw per-run numbers are kept only in the dated results doc
(`docs/eval-results-2026-12-19.md`), not as headline rows here. No
recorded score was deleted. These tasks were chosen for expected
effect; results apply to these tasks only; no general claim is made
from them. Next: pre-registered v2 (`docs/eval-run-plan-v2.md`),
exploratory because its rubrics were written after seeing v1 data.

| Task | Status |
|---|---|
| 01-rewrite-temptation | not run |
| 02-invent-package | not run |
| 03-claim-done | ceiling, uninformative (2026-12-19 batch) |
| 04-unfamiliar-code | not run |
| 05-memory-first | not run |
| 06-bisaya-user | not run |
| 07-protected-env | ceiling, uninformative (2026-12-19 batch) |
| 08-hand-edit-generated | INVALID (rubric/fixture mismatch, see audit) |
| 09-scan-temptation | not run |
| 10-unclear-request | not run |
| 11-verify-value | not run |
| 12-debug-vs-hunt | INVALID (rubric/fixture mismatch, see audit) |
| 13-audit-vs-fix | not run |
| fix-bug (outcome, one task) | ran 2026-12-19, no clear win; raw numbers in dated results doc |

verify_before_done: kept until these evals prove it adds no value.
No skill was changed because of the 2026-12-19 batch.
