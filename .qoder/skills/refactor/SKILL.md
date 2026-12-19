---
name: refactor
description: 'Dedicated reorganization pass over an existing project — split oversized files, separate mixed concerns (UI / logic / data), and arrange files into a clear folder structure WITHOUT changing behavior. Use when the user runs /refactor or asks to reorganize, restructure, or clean up a project''s files and folders.'
---

## Skill: refactor

### Purpose

Give a codebase a dedicated, safe reorganization pass: files split by responsibility, concerns separated, folders arranged by feature — with behavior provably unchanged. It exists because the harness's other quality skills deliberately do not do this job: ub-mode refactors small and in place, rule 1 (edit surgically) limits refactoring to the part a change touches, and nodejs-quality states structure rules for Node backends but runs no pass.

### When to use

When to use: `/refactor`, or any request to reorganize an existing codebase's structure — splitting files, moving code to where it belongs, separating frontend/backend concerns, fixing folder layout. Do not announce the skill or narrate progress (rule 13).

| Trigger | Example |
| --- | --- |
| `/refactor` is invoked | "/refactor" |
| A reorganization request | "Organize this project's files — everything is in one folder" |
| A split request | "This file does everything — split it up" |
| A structure cleanup | "Separate the frontend and backend code properly" |

Pairings:

- Small in-place refactors while coding (owned by ub-mode — do not escalate them into a full pass)
- Edits inside existing files (rule 1: edit surgically)
- Node backend structure decisions (follow nodejs-quality rules 11, 12, 22 — referenced, never duplicated here)

Do NOT use when: the request changes behavior (that is a feature or fix task, before or after the refactor — never mixed into it), or the project is new (writing-plans front-loads structure on new builds).

### Rules

**The one definition everything hangs on**

1. **Refactoring changes structure, never behavior.** If behavior changed, it was not a refactor — it was a rewrite. Never restructure and change behavior in the same pass.
*Source: Martin Fowler, "Refactoring" (2nd ed.) — definition; refactoring.com*

2. **Small steps, green between every step.** A refactoring is a series of small behavior-preserving transformations, each less likely to go wrong than one big move. A branch that reorganizes everything at once cannot be reviewed and is how restructures fail.
*Source: Fowler, "Refactoring" (2nd ed.); AnastasiyaW, "refactoring-safely" skill — workflow*

3. **Rollback anchor first.** Before the first move, make sure the current state is committed (or otherwise restorable) and note the anchor. Any step that cannot be undone cleanly does not start.
*Source: general practice (surgical-edit discipline)*

**Workflow — five steps, in order**

4. **Step 1 — Baseline.** Run the test suite and the build. Record the exact pass/fail counts. If the baseline is not green, STOP and report the blocker: a refactor never starts on red. If the area being moved has no tests, write characterization tests first — tests that pin what the code currently does, not what it should do.
*Source: Michael Feathers, "Working Effectively with Legacy Code" — characterization tests; Fowler — tests as the safety net for refactoring*

5. **Step 2 — Map.** Inventory the files and folders in scope. Flag the smells (table in rule 9): oversized files, mixed concerns in one file, role-based spaghetti folders, duplicated blocks. Keep the map internal for the Step 3 proposal; move nothing yet.
*Source: Fowler — code smells as the trigger vocabulary*

6. **Step 3 — Propose, then wait for approval.** Present the direct-to-the-point proposal summary required by rule 12: counts of files/units to move, split, rename, or extract; the main structure change in one line; the baseline verification counts; and the approval needed. Do not move a single file until the user approves the proposal.
*Source: project rule — the user's approval-gate requirement for this skill*

7. **Step 4 — Execute, one move at a time.** Apply the approved moves in order. After EACH move: update imports/references, run the tests. Red tests → stop, fix the move or roll it back; never stack the next move on top of a red step.
*Source: Fowler — small steps; refactoring-safely — "green between every step"*

8. **Step 5 — Verify and report.** Run the full suite and build again. Pass counts must match the baseline exactly (same tests, same count — a suite that silently runs fewer tests is a failure, not a pass). Then deliver the direct-to-the-point final summary required by rule 12.
*Source: verify_before_done — defined-and-called plus count comparison*

**Smell → move**

9. **Name the smell, then apply its paired refactoring:**

| Smell | Refactoring |
|---|---|
| Long Function | Extract Function; Decompose Conditional |
| Large Class / oversized module or file | Extract Class (Extract Module in JS/TS); Split Phase |
| Duplicated Code | Extract Function, then call it from both places |
| Divergent Change (one file changes for many unrelated reasons) | Split Phase; Extract Function/Class — split by responsibility |
| Shotgun Surgery (one change forces edits in many files) | Move Function / Move Field — gather what changes together |
| Feature Envy (code uses another module's data more than its own) | Move Function to where the data lives |
| Long Parameter List | Introduce Parameter Object |
| Mysterious Name | Rename Variable / Function / Field (Change Function Declaration) |
| Dead Code | Remove Dead Code |
| Speculative Generality (abstractions nothing uses) | Inline Function / Inline Class; Remove Dead Code |

*Source: Fowler, "Refactoring" (2nd ed.), ch. 3 (smells) + refactoring.com/catalog — each smell is paired there with these named refactorings*

**Structure rules — where things end up**

10. **Files that change together live together; split by responsibility or feature, not by technical layer.** A folder per feature/domain, self-contained; shared code moves to a clearly shared place only when two or more features genuinely use it.
*Source: obra/superpowers, writing-plans — "File Structure"; goldbergyoni/nodebestpractices §1.1 (structure by component)*

11. **Stack targets.** Node backend: follow nodejs-quality rules 11, 12, and 22 (structure by business component, 3-tier layering inside each component, explicit entry point per module) — this skill references them and does not restate or override them. Frontend (React): `src/features/<feature>/` holds that feature's components, hooks, and API calls together; `src/components/` is for UI shared by multiple features only; `src/lib/` for pure helpers; `src/services/` for external/API clients; a component file that also fetches data and computes business rules carries Divergent Change — split it. PHP: one folder per module/feature; entry points (pages/controllers) separated from business logic and from data access.
*Source: nodejs-quality rules 11, 12, 22 (Node); general practice — rule 10 applied per stack (React, PHP); no single canonical source prescribes these exact folders*

**The report — direct to the point**

12. **Default proposal and final report: summary lines only.** Keep each to a few lines:
    - **Proposal (Step 3):** counts of files/units to move, split, rename, or extract; the main structure change in one line; baseline verification counts; and the approval needed.
    - **Final report (Step 5):** counts of files/units moved, split, renamed, or extracted; verification result (tests before → after with counts, build outcome); and anything pending or needing the user's decision.
    - **No folder-structure tree, moves table, per-file/per-function listing, or line numbers by default.** Include that full detail only when the user explicitly asks for the full report.
*Source: project rule — the user's direct-to-the-point output requirement; verbose reports cost tokens and bury the decision*

**Execution output — silent by default**

13. **Work silently; do not narrate execution.** During baseline, mapping, execution, and verification, give no step-by-step narration and no per-file progress text. Speak only at the Step 3 approval gate, when a blocker or error needs attention, and in the final direct-to-the-point summary. A blocker/error message states only the blocker, its impact, and the decision or fix needed.
*Source: project rule — the user's direct-to-the-point output requirement; repeated execution text costs tokens*

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting a refactor done, confirm each item:

- [ ] Baseline was green and recorded before the first move
- [ ] Direct-to-the-point proposal summary was approved before any file moved
- [ ] Tests ran after every move; no move was stacked on a red step
- [ ] Final suite count == baseline count, all passing; build passes
- [ ] No behavior change snuck in (no logic edits beyond moves, splits, renames, and import updates)
- [ ] Execution stayed silent except for the approval gate, any blocker/error, and the final summary
- [ ] Final summary gives change counts, verification result, and anything pending or needing a decision

### Examples

**Example — one file doing everything:**

Proposal: 1 oversized file to split into 4 responsibility modules; baseline tests 6/6. Approve?

Final: Done — 1 file split into 4 responsibility modules. Verification: tests 6/6 → 6/6, build passes. Pending: none.

### Sources

- Martin Fowler, *Refactoring: Improving the Design of Existing Code* (2nd ed.) — definition of refactoring, the smell vocabulary (ch. 3), and the named refactorings; online catalog at refactoring.com/catalog.
- Michael Feathers, *Working Effectively with Legacy Code* — characterization tests.
- goldbergyoni/nodebestpractices §1.1–1.2 — structure by component, layering (via nodejs-quality rules 11, 12, 22).
- obra/superpowers, writing-plans — "File Structure" (files that change together live together; split by responsibility).
- AnastasiyaW, `refactoring-safely` skill (codex-claude-code-config) — safe-workflow model: smells as triggers, one transformation at a time, green between steps.
- Rules 3, 11 (React/PHP parts) are labeled general practice where they appear; rules 6, 12, and 13 are project rules set by the user.

- Adapted in part from goldbergyoni/nodebestpractices (structure by component, via nodejs-quality), licensed under Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/. Changes were made: distilled and reworded; that adapted material is shared under CC BY-SA 4.0 (share-alike) and is not covered by this package's MIT license; see NOTICE.md.

### Changelog

- 1.3.1 (2026-12-19) — NOTICE.md carve-out / CC BY-SA 4.0 adapted notice added to Sources. Rules unchanged.

- 1.2.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.1.0 (2026-12-16) — Trimmed output to direct-to-the-point summaries: proposals and final reports now give change counts, verification result, and pending decisions only, with folder trees, moves tables, per-file/per-function listings, and line numbers reserved for an explicitly requested full report. Execution is silent by default — no step-by-step or per-file narration; the agent speaks only at the approval gate, on a blocker/error, and in the final summary. Reason: the previous mandatory report format and repeated execution text cost too many tokens.
- 1.0.0 (2026-11-17) — Initial release: five-step gated workflow (baseline → map → propose → execute → verify), Fowler smell → move table, per-stack structure targets, and the mandatory report format (folder tree + moves table + verification line). Effect-tested on a seeded mixed-concern sample: baseline 6/6 tests, reorganized into data/pricing/format/receipt modules, 6/6 after, test file byte-identical.

Apply this playbook to the following: $ARGUMENTS
