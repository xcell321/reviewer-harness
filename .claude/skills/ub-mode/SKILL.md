---
name: ub-mode
description: 'Uncle Bob mode — Clean Code discipline from Robert C. Martin (author of Clean Code): TDD first, CRAP < 10, duplication ≥ 0.8 eliminated, mutation-tested. Use on backend/logic changes, bug fixes, and refactors.'
---

## Skill: ub-mode

### Purpose

Clean Code discipline for code changes: first make it work, then make it right, and keep every step provable against deterministic quality gates. It prevents changes that work by accident — untested, over-complex, duplicated — from shipping as if they were done.

### When to use

When to use: `/ub-mode`, or any backend/logic change, bug fix, or refactor where the code must stay clean and provable.

| Trigger | Example |
| --- | --- |
| `/ub-mode` is invoked | "/ub-mode" |
| A backend or logic change | "Add the refund flow to the orders service" |
| A bug fix | "Fix the double-charge bug" |
| A refactor | "Split this module into smaller functions" |

Pairings:

- Backend/logic changes (rule 1: edit surgically)
- Bug fixes (paired with debug-first)
- Refactors (rule 1 + debug-first)

Do NOT use when: the work is purely visual or frontend — `design-taste-frontend` and `ui-ux-pro-max` own page design. Endpoint security specifics belong to `api-security`, and security audits to `owasp-top10`.

### Rules

The principle: every change follows **First Make it Work → Then Make it Right → Follow Practice**.

### Phase 1 — First Make it Work

1. **Laziness Protocol — one decision lives in one place; ship the smallest edit that solves the problem.**
*Source: SKILL.md, "Laziness Protocol"*

2. **Foundational Thinking — get the data shape right before writing the logic; do first whatever helps every later phase; if a concurrent writer would matter, do not share state.**
*Source: SKILL.md, "Foundational Thinking"*

3. **TDD — write the failing test before changing code; see it fail for the reason you expect; make the smallest change that makes it pass; if an honest test is impractical, do not write a bad one.**
*Source: SKILL.md, "TDD"*

4. **Redesign From First Principles — do not bolt a new requirement onto the old design; ask what you would have built if it had been there from the start, think it through, deliver it in pieces.**
*Source: SKILL.md, "Redesign From First Principles"*

5. **Attack the Premise — when two fixes sharing one premise fail the same gate, write that premise in one sentence, count which actors hold the imbalance, remove the assignment, and do not start another fix until that is done.**
*Source: SKILL.md, "Attack the Premise"*

6. **Subtract Before You Add — take complexity out before adding anything.**
*Source: SKILL.md, "Subtract Before You Add"*

7. **Outcome-Oriented Execution — aim at an end state you can check; a break in the middle is allowed when planned and undoable.**
*Source: SKILL.md, "Outcome-Oriented Execution"*

8. **Build the Lever — if the work is not obvious at a glance, build the tool that does it; do one unit by hand, then make the tool match that unit.**
*Source: SKILL.md, "Build the Lever"*

9. **Architecture — Model the Domain: put the domain in a structure that makes the illegal states impossible; maintain a glossary of domain terms; if the code is already clear and local, leave it.**
*Source: SKILL.md, "Architecture — Model the Domain"*

10. **Architecture — Boundary Discipline: check the data where it enters; inside, trust it; keep business logic in a pure function.**
*Source: SKILL.md, "Architecture — Boundary Discipline"*

11. **Architecture — Type System Discipline: make the illegal value impossible to write; parse outside data once, where it comes in; do not silence the compiler.**
*Source: SKILL.md, "Architecture — Type System Discipline"*

12. **Architecture — Idempotency: running it twice, or running it after a crash halfway through, ends in the same state.**
*Source: SKILL.md, "Architecture — Idempotency"*

13. **Architecture — Shared State: if two parts do not need the same mutable thing, give each its own; if they do, allow one writer, enforced in the structure.**
*Source: SKILL.md, "Architecture — Shared State"*

### Phase 2 — Then Make it Right

14. **Fix Root Causes — reproduce it; fix the cause; a guard that only hides the crash is not a fix.**
*Source: SKILL.md, "Fix Root Causes"*

15. **Sequence work into verifiable units — finish one small unit and check it, then start the next.**
*Source: SKILL.md, "Sequence work into verifiable units"*

16. **Test Behavior, Not Implementation — the test calls the code the way its user does and checks the result that user would see; if the test would still pass when every function returned nothing, throw it out.**
*Source: SKILL.md, "Test Behavior, Not Implementation"*

17. **Crapper — every function under CRAP 10.** Use the crapper tool (computes cyclomatic complexity + test coverage + CRAP per function); reduce each function under CRAP 10 by splitting it, by testing it, or both; consider whether case statements are worth reducing.
*Source: SKILL.md, "Crapper" + README L24–25 — gate: CRAP < 10*

18. **Dryer — eliminate duplication ranked 0.8 or above.** Use the dryer tool to eliminate duplicate blocks with similarity ≥ 0.8.
*Source: SKILL.md, "Dryer" + README L27 — gate: duplication ≥ 0.8 eliminated*

19. **Mutator — cover the uncovered; kill the survivors; delete dead code.** Use the mutator tool; mutation testing exposes uncovered code and surviving mutants.
*Source: SKILL.md, "Mutator" + README L29*

20. **Refactoring — pin what the code does; change the structure; prove the behavior did not change.**
*Source: SKILL.md, "Refactoring"*

### Phase 3 — Practice

21. **Keep a Log — keep a log of every action and the reason in working notes; report summary lines only.** The log is internal: it is never dumped into chat on completion. The completion report gives what changed, the verification result, and anything pending — and shows code only when something was actually fixed or added. The full log is shown only when the user explicitly asks for it.
*Source: SKILL.md, "Keep a Log"; reporting format adapted to the user's direct-to-the-point output rule (2026-12-16)*

22. **Guard the Context Window — keep the main thread small; send the bulk elsewhere and keep the summary.**
*Source: SKILL.md, "Guard the Context Window"*

23. **Worktree Cleanup — find what is safe to remove, confirm nothing still in use needs it, then reclaim the disk; uncommitted work waits for a decision.**
*Source: SKILL.md, "Worktree Cleanup"*

24. **Commit and Push — commit often, in small ordered commits; each commit says why, what changed, and how you proved it; push to the main line at the end.**
*Source: SKILL.md, "Commit and Push"*

25. **Work silently; do not narrate execution.** During the work, give no step-by-step narration and no per-file progress text. Speak only when a blocker or error needs attention and in the final direct-to-the-point summary. A blocker/error message states only the blocker, its impact, and the decision or fix needed.
*Source: project rule — the user's direct-to-the-point output requirement (2026-12-16); repeated execution text costs tokens*

### Thresholds — the only numbers the source gives
- **CRAP < 10 per function** (rule 17).
- **Duplication similarity ≥ 0.8 eliminated** (rule 18).
- No other numeric thresholds exist in the source: no function line limit, no branch-count limit, no mutation-score percentage (the mutator's rule is "kill the survivors", with no number). Do not invent numbers and attribute them to the source.

### Tools
The source names three quality-gate tools: **crapper**, **dryer**, **mutator** (see the ub-mode repo README for the tool repos). Use them where they are installed — the gates above are the point, not the tools. *General practice:* where the tools are not installed, apply the same thresholds by manual review (estimate CRAP from complexity + coverage, flag near-duplicate blocks) and say so — a manual estimate is not a gate pass.

### Edsiel's rule

Backend team = `ub-mode` + rule 1 (edit surgically) (+ `api-security` for endpoints, `owasp-top10` for audits, `debug-first` for bugs).

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] A failing test was written first and seen to fail for the expected reason before code changed (rule 3)
- [ ] Every function is under CRAP 10 (rule 17)
- [ ] Duplication at similarity ≥ 0.8 is eliminated (rule 18)
- [ ] Mutation survivors are killed and dead code is deleted (rule 19)
- [ ] The fix addresses the root cause — no guard that only hides the crash (rule 14)
- [ ] A log of actions and reasons is kept in working notes; the completion report is summary lines only, code shown only for actual fixes/additions, execution silent except blockers and the final summary (rules 21, 25)

### Examples

**Do:** facing a bug, write the failing test first, watch it fail for the expected reason, then make the smallest change that turns it green — and split the touched function until it sits under CRAP 10.

**Do not:** bolt the new requirement onto the old design, then hide the crash behind a guard so the suite goes quiet.

### Sources

Distilled from [unclebob/ub-mode](https://github.com/unclebob/ub-mode) — by Robert C. Martin ("Uncle Bob"), author of Clean Code. The source skill is "loosely based on portions of @poteto's rules, reduced and paired with deterministic quality-gate tools" (README). Every rule below cites its source section. Anything the source does not cover is labeled "general practice".

- ub-mode skill (source): https://github.com/unclebob/ub-mode
- Clean Code (Robert C. Martin): the book behind the discipline
- License notice: ub-mode is licensed under the MIT License. Copyright (c) 2026 Robert C. Martin. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. Upstream: https://github.com/unclebob/ub-mode (LICENSE at repo root). Changes were made: distilled and reorganized into this skill's template.

### Changelog

- 1.3.1 (2026-12-19) — MIT copyright + permission notice added to Sources. Rules unchanged.

- 1.2.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.1.0 — 2026-12-16 — Output trim only: rule 21's log is now internal working notes with a summary-lines completion report (full log on request), and rule 25 adds silent execution. Execution is silent by default and code is shown only when something was actually fixed or added; full detail on explicit request. No working rule, verification, or evidence requirement was weakened. Reason: repeated execution text and verbose reports cost too many tokens.
- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

Apply this playbook to the following: $ARGUMENTS
