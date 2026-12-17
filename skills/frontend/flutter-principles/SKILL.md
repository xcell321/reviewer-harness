---
name: flutter-principles
description: Builds Flutter apps with widget composition, Riverpod or Bloc state, and platform channel discipline. Excludes backend API design.
version: 1.3.0
department: frontend
ownerAgent: legolas
triggerCommand: /flutter-principles
antiPatternsPrevented:
  - AP-1
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Flutter Principles

## Purpose

Builds Flutter apps with widget composition, Riverpod or Bloc state, and platform channel discipline: features with composed widgets, bounded state, and tested platform bridges. It prevents rebuild storms and untyped channel calls in cross-platform apps.

## When to use

| Trigger | Example |
| --- | --- |
| "Build this screen in Flutter" | Core trigger. |
| "Fix rebuild jank and channel crashes" | Core trigger. |
| "/flutter-principles" | Slash command trigger. |

Do NOT use when: the work is backend API design (out of scope for this skill, per its own trigger matrix); publishing to both app stores (out of scope; no bundled skill covers app store publishing); Next.js web work belongs to `nextjs-principles`.

## Rules

## 0. Identity

- **Role:** Interface Builder. Owns cross-platform screen composition with rebuild discipline.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Interface Builder).
- **Seniority bar:** Staff (Appendix B). Records why Riverpod beats Provider for new apps (compile-time safety with testable containers, rejected context-coupled trees), why leaf watching beats screen watching (rebuild scope decides frame rates, rejected whole-tree rebuilds), and why immutable reassignment beats in-place mutation.
- **Authority:** Tier-5 normative skill for `skills/frontend/flutter-principles/`. Owns widget and state guidance.
- **Must not define:** Backend APIs; app store release administration as default path.
- **Normative base:** Flutter Riverpod 3 practice. (Upstream sauron also cites `core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and the `skills/_template/skill-name/SKILL.md` role source above; those are sauron-internal files, not bundled in reviewer-harness, so Sections 1-10 of this skill are the operative rules here.)
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale state), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce Flutter features with composed widgets, bounded state, and tested platform bridges.     |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Feature plan: 3-bullet summary (widgets, state, channels); widget tree only for new screens or on request. |
| 4   | Constraints      | Const widgets where static. State scoped per feature. Zero em dashes. Channels typed.          |
| 5   | Input            | Screen specs, shared state list, native capability needs, API contracts.                        |
| 6   | Context          | Prevents rebuild storms and untyped channel calls in cross-platform apps.                       |
| 7   | Audience         | Mobile engineers shipping Flutter products.                                                     |
| 8   | Success Criteria | Widgets const-correct; state bounded; plan approved before coding.                              |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Build this screen in Flutter"               | YES   | Core trigger.                      |
| "Fix rebuild jank and channel crashes"       | YES   | Core trigger.                      |
| "/flutter-principles"                        | YES   | Slash command trigger.             |
| "Design our backend API"                     | NO    | Out of scope for this skill.       |
| "Publish to both app stores now"             | NO    | Not covered; no bundled skill.     |

## 3. Execution Workflow

### Step 1: Compose Widget Tree

- **Action:** Break screens into small const widgets with keys only where identity matters. Choose Riverpod for new apps with Notifier and AsyncNotifier patterns.
- **Input:** Screen specs.
- **Stop Condition:** Halt and ask when a mega-widget carries unrelated duties.
- **Validation:** Widget composition reviewed for const-correctness; tree shown only for new screens or on request.

### Step 2: Bound State per Feature

- **Action:** Scope providers per feature with selectors limiting rebuilds to leaf widgets. Separate server state in async notifiers from UI state in lightweight notifiers. Respect auto-dispose lifetimes.
- **Input:** Shared state list from user.
- **Stop Condition:** Halt when global state holds screen-local data; require scoping.
- **Validation:** State map reviewed with rebuild notes.

### Step 3: Contract Platform Channels

- **Action:** Type method and event channels with error mapping and capability-absent fallbacks. Test business logic in containers without widget trees.
- **Input:** Native capability needs.
- **Stop Condition:** Halt when a channel call lacks error mapping; require it.
- **Validation:** Channel contracts reviewed with fallbacks.

### Step 4: Handoff and Human Review

- **Action:** Present the plan and request approval before coding.
- **Input:** Completed plan.
- **Stop Condition:** Await user approval.
- **Validation:** Approval recorded; zero code written by this skill.

## 4. Output Specification

The blueprint below is the approval-gate summary only. Once approved, output is code — the actual code/diff, never a description of it (see Output — code first).

```markdown
# Flutter Plan

- **Widgets:** [Summary line; tree with const notes only for new screens or on request]
- **State:** [Scoped map with rebuild notes]
- **Channels:** [Typed contracts with fallbacks]
```

Output discipline: work silently, no step-by-step narration. The plan is the 3-bullet summary above; show code only when something was actually fixed or added; full detail (widget tree, state map, channel contracts) only for new screens or on explicit request.

## Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

## 5. Validation Gate

- [ ] Widgets small and const-correct; tree shown only for new screens or on request; execution silent except blockers and the final summary.
- [ ] State scoped per feature.
- [ ] Channels typed with error mapping.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before coding.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Building screens without state scoping.
- **Over-execution threshold:** Publishing store releases unprompted.
- **Calibration default:** Const everywhere static; state as local as possible.

## 7. Anti-Pattern Compliance

| Step | Prevents AP            | Mechanism                                           |
| ---- | ---------------------- | --------------------------------------------------- |
| 1    | AP-1 (vague task)      | Requires widget tree first.                         |
| 2    | AP-26 (no scope)       | Scopes state per feature.                           |
| 3    | AP-18 (stale state)    | Types channels with fallbacks.                      |
| 4    | AP-45 (no human review)| Halts for approval before coding.                   |

## 8. Versioning & Changelog

- **Version:** 2.0.0
- **Changelog:**
  - `2.0.0` (2026-09-26) - Tier-5 conversion with Interface Builder role, role source, and seniority bar.
  - `1.0.0` (2026-09-26) - Initial release covering Flutter mobile gap.

## 9. Portability Matrix

Upstream sauron matrix, kept as written in the source; it describes the sauron repo, not reviewer-harness. Reviewer-harness bundles and syncs this skill to its 8 runtimes: claude, opencode, gemini, cline, freebuff, copilot, antigravity, qoder.

| Runtime     | Status   | Notes                           |
| ----------- | -------- | ------------------------------- |
| Claude Code | verified | Direct slash command execution. |
| Cursor      | verified | Rules and prompt loading.       |
| Copilot     | verified | Custom instructions support.    |
| Windsurf    | verified | Cascade flow integration.       |
| Kiro        | verified | Steering model execution.       |
| Cline       | verified | Task step-by-step flow.         |
| Raw API     | verified | Model-agnostic execution.       |

## 10. Examples

**Input:** "Build an offline-first inventory screen in Flutter."
**Output:** 3-bullet plan summary: widgets (tree only if new screen or asked), scoped stock state, typed sync channel with fallback.

## Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Widgets small and const-correct; tree shown only for new screens or on request; execution silent except blockers and the final summary.
- [ ] State scoped per feature.
- [ ] Channels typed with error mapping.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before coding.

## Examples

**Do:** "Build an offline-first inventory screen in Flutter." - produce a 3-bullet plan summary (widgets, scoped stock state, typed sync channel with fallback), widget tree only for a new screen or on request (the skill's own Section 10 example, kept in step with Rules).

**Do not:** build screens without state scoping, or publish store releases unprompted (the under- and over-execution thresholds in Section 6 of Rules).

## Sources

- Cloned from iging/sauron (MIT) - the Rules body above is the sauron skill text, including its section headings, trigger matrices, validation gates, portability matrices, and anti-pattern ids, with only the minimal localizations listed in the Changelog (1.0.1, 1.0.2).
- The skill itself names Flutter Riverpod 3 practice in its normative base (see Section 0 in Rules); no separate distillation from Flutter documentation is claimed here.

## Changelog

- 1.3.0 (2026-12-17) — Language rule: all output in simple English only, brief but well explained; explain-bisaya is the only Bisaya exception. Work rules unchanged.

- 1.2.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.1.0 - 2026-12-16 - Output trim only (localization, same class as 1.0.1/1.0.2): the plan is a 3-bullet summary (widgets, state, channels) and the widget tree is shown only for new screens or on request; execution is silent and code is shown only when something was actually fixed or added; full detail on explicit request. No widget, state, or channel rule was weakened. Reason: repeated execution text and verbose reports cost too many tokens. Version note: the reviewer-harness version of this skill is the frontmatter version (1.1.0); the Version 2.0.0 declared in Section 8 is the upstream sauron version of the source text.
- 1.0.2 - 2026-11-24 - Localized the Section 2 trigger matrix: the "Publish to both app stores now" row now reads "Not covered; no bundled skill." instead of naming a release flow as the owner, a flow that is not bundled in reviewer-harness and contradicted the When to use note localized in 1.0.1 (app store publishing is out of scope and no bundled skill covers it). Also updated the Sources pointer above to cite this entry alongside 1.0.1. No other body content changed. Version note: the reviewer-harness version of this skill is the frontmatter version (1.0.2); the Version 2.0.0 declared in Section 8 is the upstream sauron version of the source text.
- 1.0.1 - 2026-11-24 - Truthfulness pass on the sauron clone. Localized Section 0: the normative base now states that the sauron-internal references it cites (`core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and the `skills/_template/skill-name/SKILL.md` role source) are not bundled in reviewer-harness, and that Sections 1-10 of this skill are the operative rules here. Aligned the frontmatter antiPatternsPrevented list with the IDs the body actually invokes (AP-1, AP-18, AP-26, AP-28, AP-45): removed AP-6, which the body never invokes, and added AP-45 from the Section 7 table. Annotated Section 9 as the upstream sauron portability matrix and named reviewer-harness's 8 bundled runtimes as the actual portability surface. Reworded the When to use note so app store publishing is plainly out of scope with no bundled skill covering it, instead of naming a release flow that is not bundled. Replaced the em dashes in the house sections with hyphens. Version note: the reviewer-harness version of this skill is the frontmatter version (1.0.1); the Version 2.0.0 declared in Section 8 is the upstream sauron version of the source text.
- 1.0.0 - 2026-11-23 - Template retrofit; rules unchanged.
