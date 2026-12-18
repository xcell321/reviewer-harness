---
name: ui-ux-pro-max
description: 'Full UI/UX audit and fix planning distilled from nextlevelbuilder/ui-ux-pro-max-skill — 222 checkable UX guidelines across 10 priority categories, plus the design-system workflow and pre-delivery checklist. Use when auditing a UI systematically, planning prioritized fixes, or building a new page/project design system.'
---

## Skill: ui-ux-pro-max

### Purpose

A full UI/UX audit and fix-planning system: 222 checkable guidelines across 10 priority categories, plus a design-system workflow and a pre-delivery checklist.
It prevents unsystematic, priority-blind UI reviews that miss critical accessibility and interaction failures.

### When to use

When to use: a full UI/UX audit, a fix plan for an existing UI, or a new page/project design system. **Scope boundary (source): skip for pure backend/API/DB/infra work. The pro-rules tables are native/mobile-app UI only — their touch-target and safe-area numbers do not transfer 1:1 to desktop web.**

| Trigger | Example |
| --- | --- |
| A full UI/UX audit of an existing interface | "Audit this app's UI and tell me what to fix first" |
| A prioritized fix plan for an existing UI | "Plan the fixes for this dashboard's UX problems" |
| A design system for a new page or project | "Set up the design system for this new project" |

Do NOT use when: the job is anti-slop visual taste for a marketing page — `design-taste-frontend` owns that; designing the 10 non-happy-path screen states is `ux-edge-states`.

### Rules

Includes the family: ui-ux-pro-max, design, design-system, ui-styling, brand, banner-design, slides.


Full detail moved verbatim to `references/guidelines.md` — open it when the task needs it; core rules above always apply.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Categories were audited in priority order 1→10; every failed guideline is recorded by its ID (full list in the report file/on request, CRITICAL/HIGH named in chat); execution silent except blockers and the final summary
- [ ] For new pages/projects, the design system was generated (Step 2) before building
- [ ] The stack was detected from project files, never assumed
- [ ] Before delivering app UI, the pro-rules Pre-Delivery Checklist was run
- [ ] No unverified search output was presented as data or persisted

### Examples

**Do:** audit category 1 (Accessibility) first; name CRITICAL/HIGH findings by guideline ID in chat — a 3.2:1 text pair fails color-contrast — and record the full failed list in the report file.

**Do not:** start with charts and data (category 10) while contrast and touch targets (categories 1–2) still fail.

### Sources

Distilled from [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT) — SKILL.md + references/quick-reference.md (all 120 UX guidelines) + references/pro-rules.md. Every rule below cites its source file. Anything the source does not cover is labeled "general practice".

- ui-ux-pro-max skill (source): https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Skill file: https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/SKILL.md
- Quick reference (120 guidelines): https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/references/quick-reference.md
- Pro rules + checklist: https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/references/pro-rules.md

### Changelog

- 1.3.1 (2026-12-19) — Split: long detail moved verbatim to references/guidelines.md; core SKILL.md slimmed, no rule changed.

- 1.2.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.1.0 — 2026-12-16 — Output trim only: chat report is counts per category + CRITICAL/HIGH failures by ID (full failed list in the report file), and execution is silent. The 222 guidelines and audit order are unchanged. Execution is silent by default and code is shown only when something was actually fixed or added; full detail on explicit request. No working rule, verification, or evidence requirement was weakened. Reason: repeated execution text and verbose reports cost too many tokens.
- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/guidelines.md`

Find them in a `references/` folder next to this skill: `.claude/skills/ui-ux-pro-max/`, `.agents/skills/ui-ux-pro-max/`, `.cline/skills/ui-ux-pro-max/`, or `skills/*/ui-ux-pro-max/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
