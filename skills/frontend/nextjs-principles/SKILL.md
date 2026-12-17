---
name: nextjs-principles
description: Next.js App Router and React 19 architecture constraints, Server Components default, caching, Server Actions security, and Turbopack optimization.
version: 1.2.0
department: frontend
ownerAgent: legolas
triggerCommand: /nextjs-principles
antiPatternsPrevented:
  - AP-4
  - AP-9
  - AP-26
  - AP-45
---

# Next.js Principles

## Purpose

Next.js App Router and React 19 architecture constraints, Server Components default, caching, Server Actions security, and Turbopack optimization: App Router apps with server-first data, secured actions, and optimized assets. It prevents client bloat, waterfall fetches, and secret leaks into bundles.

## When to use

| Trigger | Example |
| --- | --- |
| "Build this route in Next.js" | Core trigger. |
| "Fix client bloat and waterfalls" | Core trigger. |
| "/nextjs-principles" | Slash command trigger. |

Do NOT use when: the work is a React Native screen (native mobile builds are outside this skill's scope; its own trigger matrix routes them away); tuning Postgres queries (out of scope); backend database internals belong to the `database` category skills.

## Rules

## 0. Identity

- **Role:** Interface Builder. Owns server-first composition with strict client boundaries.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Interface Builder).
- **Seniority bar:** Staff (Appendix B). Records why Server Components default beats client fetching (no waterfalls, rejected useEffect data loads), why explicit cache directives beat implicit caching (predictable freshness, rejected stale surprises), and why server-only guards beat leaked secrets.
- **Authority:** Tier-5 normative skill for `skills/frontend/nextjs-principles/`. Owns App Router and rendering guidance.
- **Must not define:** Backend database internals; native mobile builds.
- **Normative base:** The references upstream sauron cites here (`core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`, and the `skills/_template/skill-name/SKILL.md` role source above) are sauron-internal files, not bundled in reviewer-harness; Sections 1-10 of this skill are the operative rules here.
- **Anti-pattern gate:** Blocks AP-4 (over-permissive client), AP-9 (unvalidated actions), and AP-26 (no scope).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce App Router apps with server-first data, secured actions, and optimized assets.         |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Route plan with boundaries, cache rules, action contracts, and asset notes.                    |
| 4   | Constraints      | Server Components default. Secrets server-only. Zero em dashes. Awaited async APIs.            |
| 5   | Input            | Route map, data needs, mutation list, SEO needs.                                                |
| 6   | Context          | Prevents client bloat, waterfall fetches, and secret leaks into bundles.                        |
| 7   | Audience         | Frontend engineers shipping Next.js App Router apps.                                            |
| 8   | Success Criteria | Boundaries strict; actions authorized; plan approved before coding.                             |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Build this route in Next.js"                | YES   | Core trigger.                      |
| "Fix client bloat and waterfalls"            | YES   | Core trigger.                      |
| "/nextjs-principles"                         | YES   | Slash command trigger.             |
| "Build a React Native screen"                | NO    | Not covered; no bundled skill.     |
| "Tune our Postgres queries"                  | NO    | Out of scope for this skill.       |

## 3. Execution Workflow

### Step 1: Draw Server Client Boundaries

- **Action:** Default every component to server rendering with use-client leaves only for hooks, browser APIs, and listeners. Enforce serializable props and feature-first src layout with App Router only.
- **Input:** Route map from user.
- **Stop Condition:** Halt on root-level use-client or Pages router additions.
- **Validation:** Boundary map reviewed per route.

### Step 2: Fetch and Cache Explicitly

- **Action:** Fetch on servers with async components, never in effects. Declare cache directives with tags and revalidation profiles, await async params and server utilities, and bound Suspense regions granularly.
- **Input:** Data needs per route.
- **Stop Condition:** Halt on effect fetching or implicit cache assumptions.
- **Validation:** Cache rules reviewed per route.

### Step 3: Secure Actions and Assets

- **Action:** Validate and authorize every Server Action with schemas plus session checks, optimize images and fonts through built-ins, lazy-load heavy clients, and guard server modules against client bundling.
- **Input:** Mutation list and asset inventory.
- **Stop Condition:** Halt on unauthorized actions or client-leaked secrets.
- **Validation:** Security audit complete per surface.

### Step 4: Handoff and Human Review

- **Action:** Present the plan and request approval before coding.
- **Input:** Completed plan.
- **Stop Condition:** Await user approval.
- **Validation:** Approval recorded; zero code written by this skill.

## 4. Output Specification

The blueprint below is the approval-gate summary only. Once approved, output is code — the actual code/diff, never a description of it (see Output — code first).

```markdown
# Next.js Plan

- **Boundaries:** [Server-first map]
- **Cache:** [Explicit rules per route]
- **Actions:** [Authorized contracts]
- **Assets:** [Optimization notes]
```

## Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

## 5. Validation Gate

- [ ] Server default with leaf clients.
- [ ] Cache explicit per route.
- [ ] Actions validated and authorized.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before coding.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Rendering client-first without boundary maps.
- **Over-execution threshold:** Building backends unprompted.
- **Calibration default:** Server unless proven interactive.

## 7. Anti-Pattern Compliance

| Step | Prevents AP            | Mechanism                                           |
| ---- | ---------------------- | --------------------------------------------------- |
| 1    | AP-4 (over-permissive) | Restricts client boundaries.                        |
| 2    | AP-26 (no scope)       | Declares cache per route.                           |
| 3    | AP-9 (unverified)      | Authorizes every action.                            |
| 4    | AP-45 (no human review)| Halts for approval before coding.                   |

## 8. Versioning & Changelog

- **Version:** 2.0.0
- **Changelog:**
  - `2.0.0` (2026-09-26) - Tier-5 conversion with Interface Builder role, role source, and seniority bar.
  - `1.0.0` - Legacy Next.js baseline.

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

**Input:** "Our Next.js app fetches in effects and leaks secrets."
**Output:** Plan with server-first boundaries, explicit cache rules, and authorized actions with server-only guards.

## Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Server default with leaf clients.
- [ ] Cache explicit per route.
- [ ] Actions validated and authorized.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before coding.

## Examples

**Do:** "Our Next.js app fetches in effects and leaks secrets." - produce a plan with server-first boundaries, explicit cache rules, and authorized actions with server-only guards (the skill's own Section 10 example, kept verbatim in Rules).

**Do not:** render client-first without boundary maps, or build backends unprompted (the under- and over-execution thresholds in Section 6 of Rules).

## Sources

- Cloned from iging/sauron (MIT) - the Rules body above is the sauron skill text, including its section headings, trigger matrices, validation gates, portability matrices, and anti-pattern ids, with only the minimal localizations listed in the Changelog (1.0.1).
- The skill's own normative base is sauron-internal (see Section 0 in Rules); no separate distillation from Next.js documentation is claimed here.

## Changelog

- 1.2.0 (2026-12-17) — Language rule: all output in simple English only, brief but well explained; explain-bisaya is the only Bisaya exception. Work rules unchanged.

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 - 2026-11-24 - Truthfulness pass on the sauron clone. Localized Section 0: the normative base now states that the references upstream sauron cites (`core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`, and the `skills/_template/skill-name/SKILL.md` role source) are sauron-internal files, not bundled in reviewer-harness, and that Sections 1-10 of this skill are the operative rules here. Aligned Section 0's gloss of AP-26 with this file's own Section 7 table ("no scope"), replacing the conflicting "leaking secrets" gloss. Aligned the frontmatter antiPatternsPrevented list with the IDs the body actually invokes (AP-4, AP-9, AP-26, AP-45): removed AP-1, AP-6, and AP-28, which the body never invokes, and added AP-45 from the Section 7 table. Reworded the Section 2 trigger matrix so a React Native screen is marked not covered with no bundled skill, instead of routing to `react-native-principles`, which is not in the reviewer-harness roster. Annotated Section 9 as the upstream sauron portability matrix and named reviewer-harness's 8 bundled runtimes as the actual portability surface. Replaced the em dashes in the house sections with hyphens. Version note: the reviewer-harness version of this skill is the frontmatter version (1.0.1); the Version 2.0.0 declared in Section 8 is the upstream sauron version of the source text.
- 1.0.0 - 2026-11-23 - Template retrofit; rules unchanged.
