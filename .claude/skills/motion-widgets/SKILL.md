---
name: motion-widgets
description: 'Use when building interactive widget motion: AI chat FAB/messages/typing dots, confetti (canvas and DOM), copy-icon swap, CTA arrow nudge, webcam hand-tracking cursor, hero dot grid, like count/heart, emoji reactions, rotating headline word, skill accordion and hover card, status ping/line, tool chips, and ticklish wordmark.'
---

## Skill: motion-widgets

Widget and feedback motion, grouped. These are the playful, app-like effects.

### Purpose

Interactive widget and feedback motion: chat FABs, confetti, copy confirmations, hand tracking, dot grids, like/reaction feedback, rotating words, accordions, and status indicators.
It prevents feedback that leaves transient DOM behind, breaks mouse/keyboard paths, or keeps canvas effects running offscreen.

### When to use

| Trigger | Example |
| --- | --- |
| A widget needs playful app-like motion | "Confetti burst when a like milestone is hit" |
| Chat or feedback needs arrival/typing states | "Messages fade in, three dots bounce while waiting" |
| A status or count must update in place | "Roll the like count old-out/new-in" |

Do NOT use when: the motion is a one-shot page entrance — `motion-entrance` owns that; the motion follows the pointer — `motion-hover` owns that; the job is the animation principles themselves (easing, stagger, performance) — `motion-design` owns those.

## References

Each recipe lives in a file under `references/`. Open only the file that holds the recipe you need.

| Reference | What it covers |
|---|---|
| [motion-ai-icon-morph](references/chat-and-typing.md#skill-motion-ai-icon-morph) | Chat FAB morphs into a wide input pill (spring easing). |
| [motion-ai-message-in](references/chat-and-typing.md#skill-motion-ai-message-in) | Chat bubble fade+rise entrance. |
| [motion-typing-dots](references/chat-and-typing.md#skill-motion-typing-dots) | Three-dot typing indicator. |
| [motion-confetti-canvas](references/confetti.md#skill-motion-confetti-canvas) | Single-canvas particle burst (gravity, drag, self-cleanup). |
| [motion-confetti-dom](references/confetti.md#skill-motion-confetti-dom) | Lightweight DOM confetti via one keyframe. |
| [motion-copy-icon-swap](references/ui-feedback.md#skill-motion-copy-icon-swap) | Copy→check icon swap + label reset. |
| [motion-cta-arrow-slide](references/ui-feedback.md#skill-motion-cta-arrow-slide) | 2px arrow nudge on CTA hover. |
| [motion-hand-tracking](references/canvas-and-tracking.md#skill-motion-hand-tracking) | MediaPipe hand cursor, pinch click, hold-scroll, skeleton. |
| [motion-hero-dot-grid](references/canvas-and-tracking.md#skill-motion-hero-dot-grid) | Interactive canvas dot lattice with cursor clearing + idle drift. |
| [motion-like-count-roll](references/reactions-and-likes.md#skill-motion-like-count-roll) | Count-up roll old-out/new-in. |
| [motion-like-heart-spring](references/reactions-and-likes.md#skill-motion-like-heart-spring) | Heart spring pop + filled liked state. |
| [motion-reaction-button-in](references/reactions-and-likes.md#skill-motion-reaction-button-in) | Staggered emoji button cascade, hover/active. |
| [motion-reaction-float](references/reactions-and-likes.md#skill-motion-reaction-float) | Floating emoji that rises, drifts, fades. |
| [motion-reaction-panel](references/reactions-and-likes.md#skill-motion-reaction-panel) | Reaction tray open/close + chevron flip. |
| [motion-reaction-ring](references/reactions-and-likes.md#skill-motion-reaction-ring) | Tap ripple ring. |
| [motion-rotating-word](references/ui-feedback.md#skill-motion-rotating-word) | Inline rotating word with mask + blur. |
| [motion-skill-accordion](references/ui-feedback.md#skill-motion-skill-accordion) | One-at-a-time max-height accordion + 45° toggle. |
| [motion-skill-card-open](references/ui-feedback.md#skill-motion-skill-card-open) | Portalled hover card scale/rotate open/close. |
| [motion-status-line-fade](references/ui-feedback.md#skill-motion-status-line-fade) | Time-based status text cross-fade. |
| [motion-status-ping](references/ui-feedback.md#skill-motion-status-ping) | Live status dot ping ring. |
| [motion-tool-chip-in](references/ui-feedback.md#skill-motion-tool-chip-in) | Staggered chip entrances that still support drag. |
| [motion-wordmark-tickle](references/ui-feedback.md#skill-motion-wordmark-tickle) | Per-letter WAAPI poke + all-poked easter egg. |

## Rules
- Canvas effects: DPR-cap at 2, pause offscreen/tab-hidden, reduced-motion = static or skip.
- Self-clean transient DOM (confetti, floats, rings) with timers + `animationend`.
- Keep interactions additive; never break mouse/keyboard paths.
- Reuse `motion-hover` → `motion-spring-physics` for any chasing/settling.
- Keep `z-index` layers explicit (overlays, toasts, confetti, cursors).

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Canvas effects DPR-capped at 2, paused offscreen/tab-hidden; static or skipped under reduced motion
- [ ] Transient DOM (confetti, floats, rings) self-cleans with timers + `animationend`
- [ ] Interactions stay additive — mouse/keyboard paths never broken
- [ ] Chasing/settling reuses the spring recipe in `motion-hover`
- [ ] `z-index` layers are explicit (overlays, toasts, confetti, cursors)

### Examples

**Do:** a like toggle that re-triggers a `.5s` heart spring, switches to the filled accent state, and fires a canvas confetti burst from the button center — with the state change kept under reduced motion.

**Do not:** spawning confetti `<span>` nodes with no removal timer, or a canvas effect that keeps its rAF loop running while its tab is hidden.

### Sources

- Distilled from the portfolio site's own code — `assets/js/main.js` and `assets/css/style.css` (plus `assets/js/hand-tracking.js` and `partials/footer.php` for the hand-tracking recipe). Every recipe cites its `file:line` source inline.
- [MediaPipe Hand Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/index) — the hand-tracking library behind the `motion-hand-tracking` recipe (landmark detection, pinch click, hold-scroll).
- The Web Animations API (WAAPI) and canvas 2D APIs — web platform APIs named in the recipes; no external docs cited.
- Confetti palettes and timing values — general practice (derived from the portfolio's own accent color and durations).

### Changelog

- 1.2.0 (2026-12-18) — Split into a core SKILL.md plus `references/` files that load on demand; all 22 recipes moved unchanged, with the reference index re-pointed to the files.
- 1.1.1 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.1 — 2026-12-13 — Added the five house-template sections (Purpose, When to use, Validation gate, Examples, Sources, Changelog); recipes unchanged.
- 1.0.0 — 2026-12-13 — Initial version (grouped widget skills, 22 recipes).

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/canvas-and-tracking.md`
- `references/chat-and-typing.md`
- `references/confetti.md`
- `references/reactions-and-likes.md`
- `references/ui-feedback.md`

Find them in a `references/` folder next to this skill: `.claude/skills/motion-widgets/`, `.agents/skills/motion-widgets/`, `.cline/skills/motion-widgets/`, or `skills/*/motion-widgets/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
