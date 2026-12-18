---
name: design-taste-frontend
description: 'Anti-slop design taste distilled from Leonxlnx/taste-skill (v2.5.1) — kind-first layout, dealt palettes/type/heroes, house rules with exact numbers, copy ban lists, motion tokens. Use when building, redesigning, or reviewing a landing/company/product/shop/cafe/hotel/studio/SaaS/AI/devtool/game site, or when a page looks generic, templated, or "AI-made". Includes a 3-tier design-token architecture (rules 60–65).'
---

## Skill: design-taste-frontend

### Purpose

Anti-slop design taste for building, redesigning, or reviewing web pages: classify the business kind first, deal palette, type, and hero from the library instead of choosing by taste, and hold every choice to checkable numbers. It prevents pages that look generic, templated, or AI-made.

### When to use

When to use: build, design, redesign, restyle, polish, or review a landing page, company site, product page, shop, cafe, hotel, studio, SaaS, AI, devtool, or game site — or when a page looks generic, templated, or "AI-made".

| Trigger | Example |
| --- | --- |
| Building or redesigning a page or site | "Build a landing page for a coffee shop" |
| Restyling or polishing an existing page | "Restyle this product page" |
| A page looks generic, templated, or AI-made | "This page looks templated — fix it" |

Do NOT use when: the job is component state behaviour — `ux-edge-states` owns state *behaviour*; this skill holds the state *values* as tokens (rule 64).

### Rules


Full detail moved verbatim to `references/method-and-numbers.md` — open it when the task needs it; core rules above always apply.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] The page was checked in a real browser over HTTP at 1440, 1024, 820, 768, and 390, and the last gate line reads `GATE: PASS` or `GATE: OPEN` (rules 57–58)
- [ ] No fixable FAIL is left after at most three rounds; any waived FAIL carries its reason (rule 58)
- [ ] Every tap target is ≥44px, no two targets sit under 8px apart, and nothing overflows at 320 (rule 59)
- [ ] Nothing is invented — no fake reviews, ratings, statistics, or testimonials (rule 43); no placeholders or `#` links (rule 44)
- [ ] Components consume semantic and component tokens only — no primitives or raw values inside a component (rule 60)

### Examples

**Do:** classify the page kind first, deal its palette and type pairing from the library, and let the hero fill the first screen alone.

**Do not:** choose a violet gradient by taste, headline it "Unlock the power of…", and add three invented stats under it.

### Sources

Distilled from [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) (`tasteskill 2.5.1`, HEAD `f6b7657`) — SKILL.md + references/layout-v4.md, copy.md, copy-tells.md, system.md, motion.md, library/palettes.json, library/type.json. Every rule below cites its source file. Anything the source does not cover is labeled "general practice".
The two library files are vendored verbatim in this repo at `skills/frontend/library/palettes.json` (64 palettes) and `skills/frontend/library/type.json` (39 pairings), so the `library/…` paths in rules 32–33 resolve from this file's directory. Upstream is MIT — the license is vendored at `skills/frontend/library/LICENSE` (Copyright (c) 2026 Leonxlnx).

- taste-skill (source): https://github.com/Leonxlnx/taste-skill
- Skill file: https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/SKILL.md

### Changelog

- 1.2.1 (2026-12-19) — Split: long detail moved verbatim to references/method-and-numbers.md; core SKILL.md slimmed, no rule changed.

- 1.1.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/method-and-numbers.md`

Find them in a `references/` folder next to this skill: `.claude/skills/design-taste-frontend/`, `.agents/skills/design-taste-frontend/`, `.cline/skills/design-taste-frontend/`, or `skills/*/design-taste-frontend/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
