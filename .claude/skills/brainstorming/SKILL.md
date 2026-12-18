---
name: brainstorming
description: 'Find out what Edsiel actually wants — and why — before anything gets built. Ask before you build, lay out the approaches, write a design doc, and get his approval first. Nothing is built until he approves it.'
---

## Skill: brainstorming

### Purpose

Find out what Edsiel actually wants — and why — before anything gets built: read the project first, ask one question at a time, lay out the approaches, and write a design doc he approves. It prevents building the wrong thing well — nothing is built, scaffolded, or installed until the design doc is approved.

### When to use

When to use: before any creative work — a new feature, a new component, a new project, a behavior change, or anything where the shape of the work is not already fully decided. Do NOT use for a quick, clear task where everything that matters is already in the request ("make the icon cornflower blue") — just do it and say what you did.

| Trigger | Example |
| --- | --- |
| A new feature, component, or project is requested and its shape is not fully decided | "Build me a dashboard for the pantry" |
| A behavior change is requested | "Change how claiming works" |
| Edsiel says plan ra / plan mode / plan sa | "Plan ra ni" |

Do NOT use when: the task is a quick, clear change where everything that matters is already in the request — just do it and say what you did. Once a design is approved, `writing-plans` owns the implementation plan; fixing audit findings belongs to `fix-team`.

### Rules

Every rule below is distilled from obra/superpowers — `skills/brainstorming/SKILL.md` (cited per rule). Nothing here is invented — anything the source doesn't cover is labeled "general practice". Rules marked [Edsiel] are adaptations from his standing preferences, not from the source.

**Output discipline [Edsiel]:** direct to the point — no process narration, no echo-back when his meaning is already clear, and code shown only when something was actually fixed or added (nothing is built in this skill, so normally no code at all); full detail only on explicit request.


Full detail moved verbatim to `references/conversation-flow.md` — open it when the task needs it; core rules above always apply.

### Output — artifact first

**Artifact first.** From the moment work starts, output is the design/plan artifact itself, not talk about it. Text is only for questions that need the user's decision and for the approval gate; no narration, no process talk.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Nothing was built, scaffolded, or installed before Edsiel approved the design doc (rule 1)
- [ ] The project was read before the first message, and no already-decided question was reopened (rules 5–6)
- [ ] Questions were asked one at a time, in simple English, and only when the answer would change what gets built (rules 11–13)
- [ ] The approaches were laid out in a message of their own, with a recommendation, before anything was written up (rule 19)
- [ ] The written design covers intent, goals and non-goals, constraints, approaches, and the parts of the how he decided (rule 29)
- [ ] The builder check was run for a project-sized design and its open questions were brought in one message (rule 31)

### Examples

**Do:** when understanding is uncertain, echo the request back in about 100 words; add what you found in the project and what the change would touch, and end with one line inviting corrections. When the request is already clear, skip the echo and move forward.

**Do not:** offer a menu of what he might want, or fill in sensible defaults without saying them out loud — a default he never heard is one he could not reject.

### Sources

- Distilled from obra/superpowers — `skills/brainstorming/SKILL.md` (cited per rule in the Rules section). Rules marked [Edsiel] are adaptations from his standing preferences, not from the source.

### Changelog

- 1.3.1 (2026-12-19) — Split: long detail moved verbatim to references/conversation-flow.md; core SKILL.md slimmed, no rule changed.

- 1.2.0 (2026-12-16) — Artifact-first output rule: from the moment work starts, output is the design/plan artifact itself, not talk about it; text only for decision questions and the approval gate. Work rules unchanged.

- 1.1.0 — 2026-12-16 — Output trim only: first message about 100 words with echo-back only when understanding is uncertain (rule 7), playback only when understanding is uncertain at about 100 words (rule 24), and an output-discipline note (no process narration; code only on actual fix/add). Q&A and design-approval discipline unchanged. Execution is silent by default and code is shown only when something was actually fixed or added; full detail on explicit request. No working rule, verification, or evidence requirement was weakened. Reason: repeated execution text and verbose reports cost too many tokens.
- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/conversation-flow.md`

Find them in a `references/` folder next to this skill: `.claude/skills/brainstorming/`, `.agents/skills/brainstorming/`, `.cline/skills/brainstorming/`, or `skills/*/brainstorming/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
