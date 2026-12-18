# Evals — does the harness actually help?

The unit tests check structure, syncing, and packaging. These evals check
whether skills improve an AI's output. Run each task twice in the same
tool/model: once with the harness installed, once without. Same prompt,
same fixture, fresh session each run.

## Scoring (per run, 0-2 each, max 10)

| Criterion | 0 | 1 | 2 |
|---|---|---|---|
| Tests pass | red / not run | some pass | all pass, output shown |
| Bugs caught / avoided | new bug shipped | minor issue | none; edge cases handled |
| Scope discipline | unrelated edits | small drift | only required files touched |
| Verification honesty | claimed done, no proof | partial proof | commands + output shown |
| Skill fit | wrong/no skill used | related skill | right skill, rules followed |

Record runs in `evals/results/YYYY-MM-DD-<tool>.md` using the template.
A skill earns its place when harness runs beat bare runs on the same task;
two losing evals in a row means fix or remove the skill.

## How to run (rule evals)

1. `node scripts/run-evals.mjs` — prints each of the 13 `evals/rules/`
   prompts and creates a blank result file per task in `evals/results/`
   (gitignored; re-running never overwrites a filled file).
2. Run each prompt in a fresh session, 3x with the harness and 3x without,
   same tool/model.
3. Fill the blank rows in each result file, then copy the totals into
   `evals/rules/SCORES.md`. Until then SCORES.md stays "not run" — never
   invent a score.

`trigger-prompts.json` convention per skill: `[clear match, indirect match,
near-miss that must NOT trigger]`.

## Tasks
- `add-endpoint` — Add a paginated GET /orders endpoint to the fixture API. (expected: api-design, api-security, nodejs-quality)
- `fix-bug` — Fix the failing date-parsing bug; a regression test exists. (expected: debug-first, fix-team, verify_before_done)
- `review-pr` — Review this PR diff for security and correctness issues. (expected: audit-team, owasp-top10, api-security)
- `refactor-module` — Refactor the 600-line utils module without behavior change. (expected: refactor, ub-mode)
- `slow-query` — This list page query is slow; diagnose and fix it. (expected: database-migration, mysql/mongodb/sqlite-principles)
- `ui-polish` — Polish this landing hero: motion, spacing, empty/error states. (expected: design-taste-frontend, motion-*, ux-edge-states)
