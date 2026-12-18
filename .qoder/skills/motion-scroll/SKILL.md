---
name: motion-scroll
description: 'Use when building scroll-driven motion: Lenis smooth scroll, IntersectionObserver reveals, hero parallax, sticky scrollytelling, timeline progress rails and year swaps, marquees, screenshot auto-pan, or a floating nav with an active-link pill.'
---

## Skill: motion-scroll

Scroll and navigation motion, grouped. Each recipe is a self-contained reference with code and `file:line` sources. Open the reference that matches the effect you need.

### Purpose

Scroll-driven motion: smooth scrolling, reveals, parallax, scrollytelling, progress rails, marquees, and scroll-aware navigation.
It prevents scroll handlers that jank, layout-thrashing scroll animations, and motion with no reduced-motion path.

### When to use

| Trigger | Example |
| --- | --- |
| The page needs inertial smooth scrolling | "Wire Lenis with a .7s ease-out cubic and a rAF loop" |
| Content must reveal or parallax as it scrolls | "Fade sections up with IntersectionObserver" |
| A section must pin while its steps advance | "Sticky work preview that swaps shots on scroll" |

Do NOT use when: the motion is a one-shot entrance — `motion-entrance` owns that; the motion follows the pointer — `motion-hover` owns that; the job is the animation principles themselves (easing, stagger, performance) — `motion-design` owns those.

## References

| Reference | What it covers |
|---|---|
| [motion-lenis-smooth-scroll](references/recipes.md#skill-motion-lenis-smooth-scroll) | Lenis smooth scroll, rAF loop, anchor scrolling, scroll lock, low-end gate. |
| [motion-scroll-reveal](references/recipes.md#skill-motion-scroll-reveal) | IntersectionObserver fade-up reveal (`.rv`), optional blur, reduced-motion. |
| [motion-scroll-reveal-pop](references/recipes.md#skill-motion-scroll-reveal-pop) | Scale/rotate pop reveal with drag-to-place (guestbook notes). |
| [motion-hero-scroll-parallax](references/recipes.md#skill-motion-hero-scroll-parallax) | Hero background/foreground parallax driven by scroll progress. |
| [motion-scrollytelling-sticky](references/recipes.md#skill-motion-scrollytelling-sticky) | Sticky pinned section that advances steps while scrolling. |
| [motion-timeline-progress-spring](references/recipes.md#skill-motion-timeline-progress-spring) | Spring-driven vertical progress fill + knob with scroll-spy. |
| [motion-timeline-year-swap](references/recipes.md#skill-motion-timeline-year-swap) | Big year counter swap (slide up out / in) on active-item change. |
| [motion-marquee-loop](references/recipes.md#skill-motion-marquee-loop) | Seamless infinite marquee, pause on hover, duplicate-content rule. |
| [motion-screenshot-pan](references/recipes.md#skill-motion-screenshot-pan) | Auto-pan tall screenshots inside a fixed frame, gated by `.on`. |
| [motion-nav-floating-pill](references/recipes.md#skill-motion-nav-floating-pill) | Nav turns into a blurred pill on scroll; sliding active-link pill. |

## Rules
- Prefer `transform`/`opacity`; avoid animating layout properties.
- Throttle scroll handlers with rAF; use `passive:true`.
- Always provide a `prefers-reduced-motion` path (instant state, no loop).
- Shared spring tuning lives in `motion-hover` → `motion-spring-physics.md`.
- If a recipe says "see motion-spring-physics", that is `motion-spring-physics` in the `motion-hover` skill.

---


Full detail moved verbatim to `references/recipes.md` — open it when the task needs it; core rules above always apply.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Only `transform`/`opacity` are animated — no layout properties
- [ ] Scroll handlers throttled with rAF and `passive:true`
- [ ] A `prefers-reduced-motion` path exists (instant state, no loop)
- [ ] Spring tuning comes from the spring recipe in `motion-hover` (one source of truth)
- [ ] Lenis is skipped on touch pointers, low-end devices, and reduced motion

### Examples

**Do:** a `.rv` element fading up with `opacity .7s` + `transform .7s cubic-bezier(.22,1,.36,1)`, fired once by IntersectionObserver, instantly visible under reduced motion.

**Do not:** animating `top` in a scroll handler without rAF throttling, or enabling Lenis on a touch pointer with no reduced-motion escape.

### Sources

- Distilled from the portfolio site's own code — `assets/js/main.js` and `assets/css/style.css`. Every recipe cites its `file:line` source inline.
- [Lenis](https://github.com/darkroomengineering/lenis) — the smooth-scroll library behind the `motion-lenis-smooth-scroll` recipe (settings, rAF loop, and `scrollTo` usage follow the library's API).
- IntersectionObserver and the Web Animations API (WAAPI) — web platform APIs named in the recipes; no external docs cited.
- The GSAP ScrollTrigger comparison in the parallax recipe is an analogy only, not a source.

### Changelog

- 1.2.1 (2026-12-19) — Split: long detail moved verbatim to references/recipes.md; core SKILL.md slimmed, no rule changed.

- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped scroll skills, 10 recipes).

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/recipes.md`

Find them in a `references/` folder next to this skill: `.claude/skills/motion-scroll/`, `.agents/skills/motion-scroll/`, `.cline/skills/motion-scroll/`, or `skills/*/motion-scroll/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
