---
name: motion-entrance
description: 'Use when elements need to enter: modals, lightboxes, command palettes, toasts, page fade-in, hero line reveals, photo-card entrance, spinning badges, SVG draw-on, hover hints, or ambient background orbs.'
---

## Skill: motion-entrance

One-shot entrances and small overlays, grouped. Most are CSS keyframes with a `.open`/`.closing` class pattern.

### Purpose

One-shot entrance motion for elements that arrive: modals, lightboxes, palettes, toasts, hero lines, and photo cards.
It prevents entrances that flash in unstyled, fight a resting transform, or trap the user behind an overlay with no exit path.

### When to use

| Trigger | Example |
| --- | --- |
| An element must appear: modal, lightbox, palette, toast | "Open the certificate modal with a rise + backdrop fade" |
| A page or hero needs a first-paint entrance | "Stagger the hero lines in on load" |
| A transient message must arrive and leave | "Slide the copied toast up, then hide it" |

Do NOT use when: the motion is driven by the pointer — `motion-hover` owns that; the motion is driven by scrolling — `motion-scroll` owns that; the job is the animation principles themselves (easing, stagger, performance) — `motion-design` owns those.

## References

| Reference | What it covers |
|---|---|
| [motion-theme-pop](references/recipes.md#skill-motion-theme-pop) | Small popover pop (fade + lift + scale overshoot). |
| [motion-command-palette-in](references/recipes.md#skill-motion-command-palette-in) | Ctrl-K palette open/close (drop+fade in, `.closing` reverse). |
| [motion-cert-modal](references/recipes.md#skill-motion-cert-modal) | Backdrop blur + panel rise + rotating close icon. |
| [motion-case-lightbox](references/recipes.md#skill-motion-case-lightbox) | Full-screen image lightbox, two-phase fade/rise open and close. |
| [motion-case-page-in](references/recipes.md#skill-motion-case-page-in) | Secondary-page fade-in + View Transition crossfade. |
| [motion-toast-slide](references/recipes.md#skill-motion-toast-slide) | Bottom accent toast, top pop-toast, palette toast. |
| [motion-rise-slide](references/recipes.md#skill-motion-rise-slide) | Simple 16px rise with delay for staggered first paint. |
| [motion-hero-rise-lines](references/recipes.md#skill-motion-hero-rise-lines) | Staggered hero lines with clearing blur. |
| [motion-photo-card-enter](references/recipes.md#skill-motion-photo-card-enter) | Featured photo card rises/scales into its resting tilt. |
| [motion-spinning-badge](references/recipes.md#skill-motion-spinning-badge) | Pop-in + continuous spin, reverse spin on hover. |
| [motion-script-squiggle](references/recipes.md#skill-motion-script-squiggle) | SVG stroke-dashoffset draw-on + script label. |
| [motion-hoverme-hint](references/recipes.md#skill-motion-hoverme-hint) | "Hover me" hint that shows once and hides. |
| [motion-ambient-orbs](references/recipes.md#skill-motion-ambient-orbs) | Slow-drifting blurred gradient orbs for depth. |

## Rules
- Entrance keyframes may use `from` only; the element's natural state is the end state.
- Use `.closing` for exits that must play before `display:none`; remove classes on a timer or `animationend`.
- Don't let an entrance transform fight a resting transform — wrap the element.
- Keep overlays above content (`z-index`) and lock body scroll while open.
- Always add a `prefers-reduced-motion` branch (instant show/hide).

---


Full detail moved verbatim to `references/recipes.md` — open it when the task needs it; core rules above always apply.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Keyframes define `from` only; the element's natural state is the end state
- [ ] Exits use `.closing` and play before `display:none` (timer or `animationend`)
- [ ] The entrance transform does not fight a resting transform (wrapper used where needed)
- [ ] Overlays sit above content (`z-index`) and lock body scroll while open
- [ ] A `prefers-reduced-motion` branch shows/hides instantly

### Examples

**Do:** a modal that rises with `certIn .3s cubic-bezier(.22,1,.36,1)` from `opacity:0; translateY(12px) scale(.985)`, backdrop fading in, body scroll locked, instant show under reduced motion.

**Do not:** an entrance keyframe that defines both `from` and `to` with a hardcoded end state that overwrites the element's resting tilt — or an overlay with no `.closing` path that vanishes mid-animation.

### Sources

- Distilled from the portfolio site's own code — `assets/css/style.css` and `assets/js/main.js` (plus `assets/js/case-study.js` for the lightbox handlers). Every recipe cites its `file:line` source inline.
- CSS View Transitions API (web platform) — the `motion-case-page-in` recipe's cross-document crossfade; named in the recipe, no external docs cited.
- Easing and `from`-only keyframe conventions — general practice (the overshoot curve `cubic-bezier(.3,1.4,.5,1)` and the `.open`/`.closing` class pattern are the file's own conventions).

### Changelog

- 1.2.1 (2026-12-19) — Split: long detail moved verbatim to references/recipes.md; core SKILL.md slimmed, no rule changed.

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped entrance skills, 13 recipes).

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/recipes.md`

Find them in a `references/` folder next to this skill: `.claude/skills/motion-entrance/`, `.agents/skills/motion-entrance/`, `.cline/skills/motion-entrance/`, or `skills/*/motion-entrance/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
