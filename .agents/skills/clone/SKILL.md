---
name: clone
description: 'Fully clone a website''s design — layout, components, animations, borders — while replacing all text and assets with your own.'
---

## Skill: clone

### Purpose

Clone a website's design faithfully — layout, components, animations, borders — while replacing all text and assets with the user's own.
It prevents inventing a generic layout as a substitute for measuring and reproducing the reference design.

### When to use

When to use: the user asks to clone a website or design, and gives a URL or reference to copy.

| Trigger | Example |
| --- | --- |
| The user asks to clone a website or design | "Clone this site's design for my portfolio" |
| The user gives a URL or reference to copy | "Make my page look like this URL" |

Do NOT use when: the job is original design taste for a new page — `design-taste-frontend` owns that; ready-made animated components are `vengeance-ui`.

### Rules

- Clone the DESIGN, replace the CONTENT. That is the whole rule: everything visual may be reproduced, everything owned must be replaced.
- First, FETCH the target: open the given URL and inspect the live rendered page and its styles. Reading the page's text alone is not an inventory — sizes, colors, fonts, and spacing live in the rendered styles, so the rendered page is what you measure. If the page cannot be fetched or inspected, stop and say so, and ask the user for screenshots — never invent a generic layout as a substitute.
- Then inventory the target with EXACT measurements, for every section and component: layout grid, colors (hex values), fonts (family, weight, exact px size, line height), spacing (exact px padding, margins, gaps), borders (width, style, radius), container widths, image dimensions (exact width × height) and placements, responsive breakpoints, and every animation (type, exact duration in ms, easing, trigger). Write the inventory to a file before writing any code — the inventory lives in that file and is never dumped into chat. An unmeasured value is recorded as unknown — never replaced with a generic default.
- Rebuild from the inventory with original code: reproduce the look and motion using the recorded measurements exactly, never paste the target's source code, never substitute generic defaults (no standard hero, standard cards, or placeholder layout).
- Replace every owned thing: all text (headings, skills, descriptions, projects), all image files, logos, and brand names become the user's own content or placeholders. Image placement and sizes may be copied; image files may not.
- Front-end only: a clone reproduces the look, never the backend — no login, database, or dynamic data.
- If the target is the user's own site, their own assets may be reused.
- Afterwards, validate: compare screenshots side by side, check responsive breakpoints, audit every recorded measurement against the rebuild (sizes, spacing, fonts, colors), and audit that no third-party image, text, or brand remains. Report in summary lines only: what was cloned, what was replaced, and any measurement that could not be verified. Show code only for what was actually added; the full inventory and measurement audit stay in the file, shown only on request.
- Work silently; do not narrate execution. No step-by-step or per-section progress text — speak only when blocked (for example, the target cannot be fetched), on an error, and in the final summary.
- If no browser or screenshot tooling is available in this environment, degrade honestly: run every check that does not need a rendered comparison (the measurement audit against the fetched styles and markup, the breakpoint check, the replaced-content audit) and state plainly in the report that the visual side-by-side was skipped — never imply it was done, and never report a visual match you did not actually see.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] The target was fetched and inspected as a rendered page, not read as text alone
- [ ] A written inventory with exact measurements exists before any code was written
- [ ] Every recorded measurement was audited against the rebuild (sizes, spacing, fonts, colors)
- [ ] No third-party image, text, or brand remains — all owned content was replaced
- [ ] Responsive breakpoints were checked against the target
- [ ] Inventory kept in a file, not dumped into chat; execution silent except blockers and the final summary; code shown only for actual additions

### Examples

**Do:** fetch the target, record its exact hex colors, px sizes, and animation durations in a written inventory, then rebuild from that inventory with the user's own text and images.

**Do not:** invent a generic hero-and-cards layout when the target cannot be fetched — stop and ask for screenshots instead.

### Sources

No external source is cited in this skill; the rules stand as written (general practice).

### Changelog

- 1.2.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.1.0 — 2026-12-16 — Output trim only: the measurement inventory goes to a file (never dumped into chat), the chat report stays the bounded cloned/replaced/unverified summary, and execution is silent. Measurement and validation requirements unchanged. Execution is silent by default and code is shown only when something was actually fixed or added; full detail on explicit request. No working rule, verification, or evidence requirement was weakened. Reason: repeated execution text and verbose reports cost too many tokens.
- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

Apply this playbook to the following: $ARGUMENTS
