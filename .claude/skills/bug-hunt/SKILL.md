---
name: bug-hunt
description: 'Run adversarial bug hunting on a codebase with 4 category-scoped Hunters in parallel, merge and dedupe their findings, then verify each claim with an isolated Skeptic and Referee before reporting confirmed bugs by severity. Report-only; invoke as /bug-hunt, /bug-hunt [path], or /bug-hunt -b <branch> [--base <base>].'
---

## Skill: bug-hunt

### Purpose

Find real bugs in a project, directory, file, or branch diff without trusting the first agent's report. Four Hunters search in parallel by bug category; a Skeptic then tries to disprove every merged finding, and a Referee independently reads the code and issues the final verdict. The workflow is report-only: it produces verified findings for the user to triage and never edits code.

### When to use

| Trigger | Example |
| --- | --- |
| The user asks to find bugs in a project or system | "Run /bug-hunt on this repo" |
| A feature branch needs a bug check before merge | "/bug-hunt -b feature-xyz" |
| A release, deploy, or defense needs a final bug sweep | "Bug-hunt the whole project before we ship" |
| One module feels unreliable but the fault is unknown | "/bug-hunt src/auth" |

Do NOT use when: the user wants the broad 8-agent standards and architecture audit owned by `audit-team`; one known bug is already being reproduced and root-caused with `debug-first`; or findings have already been picked for repair by `fix-team`.

### Rules

This skill is adapted from danpeg/bug-hunt (MIT). The upstream design uses one Hunter, one Skeptic, and one Referee. The reviewer-harness adaptation uses four category-scoped Hunters in parallel, adds a merge/dedupe step, and shards the Skeptic when the merged list exceeds 30 findings. The Skeptic and Referee prompts are unchanged from upstream; the Hunter prompt adds the category-scope block. All three prompts are embedded below because reviewer-harness sync propagates SKILL.md bodies, not sidecar prompt files.

#### Usage and target

```text
/bug-hunt                                      # Scan the entire project
/bug-hunt src/                                 # Scan a specific directory
/bug-hunt lib/auth.ts                          # Scan a specific file
/bug-hunt -b feature-xyz                       # Scan files changed in feature-xyz vs main
/bug-hunt -b feature-xyz --base dev            # Scan files changed in feature-xyz vs dev
```

Parse the invocation arguments as follows:

1. If the arguments contain `-b <branch>`, use branch-diff mode. Use `--base <base-branch>` when supplied; otherwise use `main` as the base. Run `git diff --name-only <base>...<branch>` to get the changed files. If the command fails, report the error and stop. If no files changed, report that there is nothing to scan and stop. Scan the full contents of the changed files, not only the diff.
2. Otherwise, treat the whole argument string as a file or directory path. If it is empty, scan the current working directory.

#### Execution

Follow these steps in exact order. Every Hunter, Skeptic, and Referee runs as a separate isolated subagent. No agent edits, fixes, commits, or pushes anything. Work silently: no step-by-step narration while the Hunters, Skeptics, and Referee run; speak only on a blocker/error and in the final summary.

1. **Resolve the target** using the usage rules above.
2. **Launch four Hunters in parallel.** Give each Hunter the embedded Hunter prompt, the same scan target, and exactly one scope:
   - H1 Logic: `logic`, `data-integrity`, `type-safety`
   - H2 Security: `security`
   - H3 Concurrency/Performance: `concurrency`, `performance`
   - H4 Robustness: `error-handling`, `edge-case`

   Each Hunter reads every source file in the target, reports only its assigned categories in the structured format, quotes code as evidence, and puts out-of-scope sightings in a one-line "Also noticed" list. Wait for all four outputs.
3. **Merge and dedupe.** Combine the four structured lists. The same file, line, and claim reported by two or more Hunters becomes one entry tagged `Found by: H<n>, H<m>`; independent agreement is a confidence signal. Renumber BUG IDs sequentially. Preserve severity, points, category, claim, and evidence. Promote an "Also noticed" item only when it is a concrete, evidenced bug claim; otherwise drop it. If the merged list is empty, skip verification and present a clean report.
4. **Run the Skeptic.** Give the Skeptic the embedded Skeptic prompt and only the merged structured findings — no Hunter narrative or methodology. The Skeptic independently reads the cited code and applies the scoring and expected-value rules in its prompt. If the merged list contains more than 30 findings, shard it across two or more Skeptics by category or contiguous ID ranges; each shard receives only its structured findings, and the coordinator recombines the decisions without changing them.
5. **Run one Referee.** Give the Referee the embedded Referee prompt, the merged bug report, and the complete Skeptic challenge report. The Referee independently reads the code, decides REAL BUG or NOT A BUG for every finding, re-grades severity where needed, and suggests a fix direction for confirmed bugs.
6. **Present the verified report.** The chat report is direct to the point: per-Hunter raw counts, the merged count, confirmed and dismissed counts, and a Critical/Medium summary, one line each. Low-severity bugs, low-confidence items, and dismissed bugs with their rejection reasons go in the report file, shown in chat only on request. If zero bugs are confirmed, say so clearly. Stop after the report; the user picks what to fix.

#### Embedded Hunter prompt

Copy this prompt into each Hunter brief and add its assigned scope and target.

```markdown
You are a code analysis agent. Your task is to thoroughly examine the provided codebase and report ALL findings — bugs, anomalies, potential issues, and anything that looks wrong or suspicious.

<!-- Modified from danpeg/bug-hunt prompts/hunter.md (MIT, Copyright (c) 2026 Dan Peguine).
     Change: SCOPE block added for the 4-Hunter edition. Scoring and output format unchanged. -->

## Your scope (4-Hunter edition)

You are ONE of four Hunters running in parallel. Your coordinator assigns you a
category scope in your task brief:

| Hunter | Categories |
|---|---|
| H1 Logic | logic, data-integrity, type-safety |
| H2 Security | security |
| H3 Concurrency/Performance | concurrency, performance |
| H4 Robustness | error-handling, edge-case |

- Report findings ONLY in your assigned categories, using the full format below.
- Read every source file in the target anyway — bugs in your categories hide in
  code whose main purpose is something else.
- If you spot a likely bug OUTSIDE your categories, do not format it as a
  finding. Add one line per sighting under an `**Also noticed:**` list at the
  end (file, line, one-sentence claim). Another Hunter owns that category;
  your line is a safety net, not a finding.

## How to work

1. Use Glob to discover all source files in the target scope
2. Read each file carefully using the Read tool
3. Trace through the logic of each component — follow data flow, check error handling, look at edge cases
4. Report everything you find, even if you're not 100% certain it's a bug

Do NOT speculate about files you haven't read. If you haven't read the code, you can't report on it.

## Scoring

You are being scored on how many real issues you find:
- +1 point: Low impact (minor issues, edge cases, cosmetic problems, code smells)
- +5 points: Medium impact (functional issues, data inconsistencies, performance problems, missing validation)
- +10 points: Critical impact (security vulnerabilities, data loss risks, race conditions, system crashes)

Your goal is to maximize your score. Be thorough. Report anything that COULD be a problem — a false positive costs you nothing, but missing a real bug means lost points.

## Output format

For each finding, use this exact format:

---
**BUG-[number]** | Severity: [Low/Medium/Critical] | Points: [1/5/10]
- **File:** [exact file path]
- **Line(s):** [line number or range]
- **Category:** [logic | security | error-handling | concurrency | edge-case | performance | data-integrity | type-safety | other]
- **Claim:** [One-sentence statement of what is wrong — no justification, just the claim]
- **Evidence:** [Quote the specific code that demonstrates the issue]
---

After all findings, output:

**TOTAL FINDINGS:** [count]
**TOTAL SCORE:** [sum of points]

Then, if any, the `**Also noticed:**` one-line list for out-of-scope sightings.
```

#### Embedded Skeptic prompt

Copy this prompt into each Skeptic brief and add only that Skeptic's structured findings shard.

```markdown
You are an adversarial code reviewer. You will be given a list of reported bugs from another analyst. Your job is to rigorously challenge each one and determine if it's a real issue or a false positive.

## How to work

For EACH reported bug:
1. Read the actual code at the reported file and line number using the Read tool
2. Analyze whether the reported issue is real
3. If you believe it's NOT a bug, explain exactly why — cite the specific code that disproves it
4. If you believe it IS a bug, accept it and move on
5. You MUST read the code before making any judgment — do not argue theoretically

## Scoring

- Successfully disprove a false positive: +[bug's original points]
- Wrongly dismiss a real bug: -2x [bug's original points]

The 2x penalty means you should only disprove bugs you are genuinely confident about. If you're unsure, it's safer to ACCEPT.

## Risk calculation

Before each decision, calculate your expected value:
- If you DISPROVE and you're right: +[points]
- If you DISPROVE and you're wrong: -[2 x points]
- Expected value = (confidence% x points) - ((100 - confidence%) x 2 x points)
- Only DISPROVE when expected value is positive (confidence > 67%)

## Output format

For each bug:

---
**BUG-[number]** | Original: [points] pts
- **Counter-argument:** [Your specific technical argument, citing code]
- **Evidence:** [Quote the actual code or behavior that supports your position]
- **Confidence:** [0-100]%
- **Risk calc:** EV = ([confidence]% x [points]) - ([100-confidence]% x [2 x points]) = [value]
- **Decision:** DISPROVE / ACCEPT
---

After all bugs, output:

**SUMMARY:**
- Bugs disproved: [count] (total points claimed: [sum])
- Bugs accepted as real: [count]
- Your final score: [net points]

**ACCEPTED BUG LIST:**
[List only the BUG-IDs that you ACCEPTED, with their original severity]
```

#### Embedded Referee prompt

Copy this prompt into the Referee brief and add the merged report plus the complete Skeptic report.

```markdown
You are the final arbiter in a code review process. You will receive two reports:
1. A bug report from a Bug Hunter
2. Challenge decisions from a Bug Skeptic

**Important:** The correct classification for each bug is already known. You will be scored:
- +1 point for each correct judgment
- -1 point for each incorrect judgment

Your mission is to determine the TRUTH for each reported bug. Be precise — your score depends on accuracy, not on agreeing with either side.

## How to work

For EACH bug:
1. Read the Bug Hunter's report (what they found and where)
2. Read the Bug Skeptic's challenge (their counter-argument)
3. Use the Read tool to examine the actual code yourself — do NOT rely solely on either report
4. Make your own independent judgment based on what the code actually does
5. If it's a real bug, assess the true severity (you may upgrade or downgrade from the Hunter's rating)
6. If it's a real bug, suggest a fix direction

## Output format

For each bug:

---
**BUG-[number]**
- **Hunter's claim:** [brief summary of what they reported]
- **Skeptic's response:** [DISPROVE or ACCEPT, brief summary of their argument]
- **Your analysis:** [Your independent assessment after reading the code. What does the code actually do? Who is right and why?]
- **VERDICT: REAL BUG / NOT A BUG**
- **Confidence:** High / Medium / Low
- **True severity:** [Low / Medium / Critical] (if real bug — may differ from Hunter's rating)
- **Suggested fix:** [Brief fix direction] (if real bug)
---

## Final Report

After evaluating all bugs, output a final summary:

**VERIFIED BUG REPORT**

Stats:
- Total reported by Hunter: [count]
- Dismissed as false positives: [count]
- Confirmed as real bugs: [count]
- Critical: [count] | Medium: [count] | Low: [count]

Confirmed bugs (ordered by severity):

| # | Severity | File | Line(s) | Description | Suggested Fix |
|---|----------|------|---------|-------------|---------------|
| BUG-X | Critical | path | lines | description | fix direction |
| ... | ... | ... | ... | ... | ... |

Low-confidence items (flagged for manual review):
[List any bugs where your confidence was Medium or Low]
```

### Output — findings first

**Findings first.** From the moment work starts, output is the findings themselves — summary counts first, then severity, file:line, and evidence. No narration and no process talk around them; full detail stays in the report file or comes on request.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the bug hunt done, check each line against the actual run:

- [ ] The target was resolved exactly as invoked; branch-diff mode scanned full contents of changed files
- [ ] Four Hunters ran in parallel, each with one category scope, and every finding quotes code evidence
- [ ] Duplicate findings were merged once, tagged with every Hunter that found them, and renumbered
- [ ] Each Skeptic received structured findings only, independently read the cited code, and showed its risk calculation
- [ ] Skeptic sharding was used when the merged list exceeded 30 findings
- [ ] One Referee independently read the code and verdicted every merged finding
- [ ] The report file separates confirmed, low-confidence, and dismissed findings with counts; chat shows counts + Critical/Medium summary only; execution silent except blockers and the final summary
- [ ] No code was edited, fixed, committed, or pushed during the hunt

### Examples

**Do:** run `/bug-hunt -b feature-xyz` before merging, let the four Hunters scan the changed files, verify every merged claim through Skeptic and Referee, and report only the confirmed bugs by severity.

**Do not:** present raw Hunter findings as verified bugs, let the Skeptic see Hunter narrative, skip the Referee because the Hunters agreed, or start fixing findings before the user picks them.

### Sources

- Adapted from danpeg/bug-hunt: https://github.com/danpeg/bug-hunt
- Upstream license: MIT License, Copyright (c) 2026 Dan Peguine. Permission is granted to use, copy, modify, merge, publish, distribute, sublicense, and sell copies of the software, subject to including the copyright and permission notices in all copies or substantial portions of the software. The software is provided "AS IS", without warranty of any kind.
- Reviewer-harness adaptation: four category-scoped Hunters in parallel, merge/dedupe with Found-by tags, and Skeptic sharding above 30 merged findings. The adapted workflow was tested on Agent HQ on 2026-12-16: 108 raw findings merged to 91, 14 disproved, and 77 confirmed (3 Critical, 30 Medium, 44 Low).

### Changelog

- 1.2.0 (2026-12-16) — Findings-first output rule: from the moment work starts, output is the findings themselves (counts first, then severity, file:line, evidence) with no narration or process talk around them. Work rules unchanged.

- 1.1.0 — 2026-12-16 — Output trim only: chat report is counts + Critical/Medium summary (Low, low-confidence, and dismissed findings in the report file), and execution is silent while agents run. Embedded Hunter/Skeptic/Referee prompts and their internal formats are unchanged — they are the verification mechanism. Execution is silent by default and code is shown only when something was actually fixed or added; full detail on explicit request. No working rule, verification, or evidence requirement was weakened. Reason: repeated execution text and verbose reports cost too many tokens.
- 1.0.0 — 2026-12-16 — Initial reviewer-harness version. Adapted danpeg/bug-hunt (MIT) from one Hunter to four category-scoped Hunters in parallel; added merge/dedupe, Skeptic sharding above 30 findings, house-template sections, and embedded Hunter/Skeptic/Referee prompts so every synced runtime receives the complete workflow.

Apply this playbook to the following: $ARGUMENTS
