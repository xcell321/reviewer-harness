---
name: motion-hover
description: 'Use when building pointer/hover motion: spring physics, 3D card tilt, cursor spotlight, floating hover-preview cards, drag-with-spring chips and notes, or a consistent set of CSS hover micro-interactions.'
---

## Skill: motion-hover

Pointer- and hover-driven motion, grouped. Start with the spring reference if you need smooth chasing or settling; the others build on it.

### Purpose

Pointer- and hover-driven motion: spring chasing, 3D tilt, cursor spotlights, pointer-following preview cards, and drag-with-spring interactions.
It prevents hover motion that lags the pointer, animates layout properties, or keeps running after the pointer leaves.

### When to use

| Trigger | Example |
| --- | --- |
| An element must chase the pointer or settle after release | "Tilt the photo card toward the cursor with a spring" |
| A card needs a cursor-following glow or preview | "Spotlight follows the mouse across feature cards" |
| Chips or notes must be draggable and settle | "Drag toolkit chips freely, spring back on release" |

Do NOT use when: the motion is a one-shot entrance — `motion-entrance` owns that; the motion is scroll-driven — `motion-scroll` owns that; the job is a ready-made animated component — `vengeance-ui` owns those.

## References

| Reference | What it covers |
|---|---|
| [motion-spring-physics](references/recipes.md#skill-motion-spring-physics) | Dependency-free spring integrator + tuning table (tilt, follow, drag, progress). |
| [motion-card-3d-tilt](references/recipes.md#skill-motion-card-3d-tilt) | Spring `rotateX/rotateY` tilt, cursor glow, image crossfade. |
| [motion-spotlight-follow](references/recipes.md#skill-motion-spotlight-follow) | `--mx/--my` spotlight glow + masked accent ring, optional tilt. |
| [motion-skill-hover-card](references/recipes.md#skill-motion-skill-hover-card) | Portal preview card follows pointer, WAAPI body swap, pin. |
| [motion-toolkit-drag-spring](references/recipes.md#skill-motion-toolkit-drag-spring) | Free-drag chips, elastic bounds, spring settle, tidy reset. |
| [motion-guestbook-drag](references/recipes.md#skill-motion-guestbook-drag) | Sticky-note rotation, hover straighten/scale, drag-and-drop. |
| [motion-hover-microinteractions](references/recipes.md#skill-motion-hover-microinteractions) | Card lift, image zoom, button brightness, chip press, link colors. |

## Rules
- Gate expensive hover effects to `@media(hover:hover) and (pointer:fine)`.
- Write pointer position to CSS vars or `translate`; never animate `top/left`.
- Cancel/own your rAF loop; stop it on settle and on `pointerleave`.
- Respect `prefers-reduced-motion` (no tilt/drag animation, keep state changes).
- This skill reuses `motion-spring-physics`; keep one tuning table as the source of truth.

---


Full detail moved verbatim to `references/recipes.md` — open it when the task needs it; core rules above always apply.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Expensive hover effects gated to `@media(hover:hover) and (pointer:fine)`
- [ ] Pointer position written to CSS vars or `translate`, never `top`/`left`
- [ ] The rAF loop is cancelled/owned: stops on settle and on `pointerleave`
- [ ] `prefers-reduced-motion` respected (no tilt/drag animation, state changes kept)
- [ ] Spring tuning comes from the one tuning table in the spring recipe

### Examples

**Do:** a photo card tilting ±7° on a spring (`k=150, c=18, m=1`) with a radial glow lerping toward the cursor, rAF stopped on settle, no tilt under reduced motion.

**Do not:** writing the pointer position into `top`/`left` every frame, or leaving a rAF loop running after `pointerleave`.

### Sources

- Distilled from the portfolio site's own code — `assets/js/main.js` and `assets/css/style.css`. Every recipe cites its `file:line` source inline.
- The spring integrator (`assets/js/main.js:1-32`) is the file's own implementation; semi-implicit Euler integration is general practice (a standard numerical method, not a cited source).
- Hover micro-interaction timings (150–300ms, ease-out) — general practice.

### Changelog

- 1.2.1 (2026-12-19) — Split: long detail moved verbatim to references/recipes.md; core SKILL.md slimmed, no rule changed.

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped hover skills, 7 recipes).

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/recipes.md`

Find them in a `references/` folder next to this skill: `.claude/skills/motion-hover/`, `.agents/skills/motion-hover/`, `.cline/skills/motion-hover/`, or `skills/*/motion-hover/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
