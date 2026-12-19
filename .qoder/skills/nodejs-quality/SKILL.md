---
name: nodejs-quality
description: '93 Node.js backend rules distilled from nodebestpractices (105k stars) — the 62 quality rules (error handling, project structure, code style, testing, production, Node-specific security, Docker) plus the merged backend-performance (19) and devops-basics (12) rule sets. Excludes what system-design, api-security, and owasp-top10 cover.'
---

## Skill: nodejs-quality

### Purpose

93 checkable rules for writing and reviewing Node.js code — error handling, project structure, code style, testing, production, Node-specific security, and Docker, plus the merged Backend Performance and DevOps Basics rule sets. It prevents swallowed errors, thin tests, spaghetti structure, and production surprises.

### When to use

When to use: writing or reviewing Node.js code — a new endpoint, a new service, a refactor, or any time the question is "is this code correct, testable, and shippable?" — performance and deployment questions are covered by this skill's own merged sections (Backend Performance, DevOps Basics) below. Apply when errors are swallowed, tests are thin, files are spaghetti, or production surprises keep happening.

| Trigger | Example |
| --- | --- |
| Writing Node.js code | "Add a `GET /users/:id` endpoint" |
| Reviewing Node.js code | "Is this service correct, testable, and shippable?" |
| A performance or deployment question about a Node service | Covered by this skill's merged Backend Performance and DevOps Basics sections below |

Do NOT use when: the question is API security design (`api-security`), an OWASP web-application audit (`owasp-top10`), or architecture and scaling design (`system-design`) — this skill excludes what those cover and points to them instead.

### Rules

Every rule below is distilled from goldbergyoni/nodebestpractices (cited per rule: the `sections/` file and the README section). Nothing here is invented — if the repo doesn't cover a topic, it is labeled "general practice" instead. Rules covered by `system-design`, `api-security`, or `owasp-top10` are NOT repeated here; the skill points to them instead. (`backend-performance` and `devops-basics` were merged into this skill on 2026-11-13 — their rules are the two Merged sections at the end.)

### Reference files (open only when needed)

| File | Open it when |
| --- | --- |
| `references/error-handling.md` | writing or reviewing error handling, async failures, or process-level error events. |
| `references/structure-and-style.md` | organizing a project or reviewing code style and naming. |
| `references/testing.md` | writing or reviewing tests. |
| `references/production-security-docker.md` | preparing production, hardening security, or writing a Dockerfile; also the gaps found by the effectiveness test. |
| `references/performance.md` | a performance, caching, resilience, or concurrency question. |
| `references/devops.md` | container images, shutdown, logging, or runtime guards. |
| `references/changelog.md` | version history of this skill. |

### Quick check before shipping
- [ ] Errors use one AppError type with `isOperational`; centralized handler; uncaught/rejection handlers wired
- [ ] API errors documented (OpenAPI); error flows tested, not just happy paths
- [ ] Arguments validated at function tops (fail fast); promises `return await`ed
- [ ] Components structured by domain, 3-tier layers, no web objects in domain logic
- [ ] Config validated at startup; secrets out of committed code
- [ ] ESLint + Prettier + security plugin; `===` everywhere; no side effects at module top
- [ ] API tests first; tests named in 3 parts (AAA); no global fixtures; coverage threshold enforced
- [ ] Deps locked (`npm ci`); Node LTS pinned; `NODE_ENV=production`; zero-downtime deploys
- [ ] Logs to stdout only; no `eval`/dynamic `require()`; `node:` protocol on built-ins
- [ ] Multi-stage Docker build; `.dockerignore` set; image scanned and linted; no `latest` tag
- [ ] Every code path sends a response (no hung requests); functions do one job; no magic numbers (rules 60–62)

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Errors use the one AppError type with `isOperational`, handled by the centralized handler (rules 2–3)
- [ ] Every code path sends a response — no hung requests (rule 60)
- [ ] Arguments are validated at function tops, fail fast; async errors flow through async/await, never callbacks (rules 8, 1)
- [ ] Error flows are tested, not just happy paths (rule 7)
- [ ] Dependencies are locked and installed with `npm ci`; Node LTS is pinned; `NODE_ENV=production` (rules 35, 39)
- [ ] Logs go to stdout only, through a mature logger — never `console.log` (rules 41, 6)
- [ ] No `eval`, dynamic `require()`, or hand-rolled regex on user input (rules 44–45)
- [ ] Docker builds are multi-stage and the image is pinned — never `latest` (rules 51, 57)

### Examples

**Do:** `throw new AppError('user not found', 404, true)` and let the centralized handler log it and send the response.

**Do not:** `throw "user not found"` inside a route, catch it in the middleware, and `console.log` it.

### Sources

- Adapted from Node.js best practices by goldbergyoni: https://github.com/goldbergyoni/nodebestpractices — licensed under Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/. Changes: distilled, reworded, reorganized; shared under CC BY-SA 4.0 (share-alike), not covered by this package's MIT license.
- Adapted in part from System design primer by donnemartin: https://github.com/donnemartin/system-design-primer — licensed under Creative Commons Attribution 4.0 International (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/. Changes: distilled and reworded; not covered by this package's MIT license.
- OWASP-cited rules: Adapted from OWASP material (https://owasp.org/Top10/), licensed under Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/ (upstream LICENSE: https://github.com/OWASP/Top10/blob/master/LICENSE). Changes were made: distilled and reworded. The adapted material is shared under CC BY-SA 4.0 (share-alike) and is not covered by this package's MIT license; see NOTICE.md.
- Combined file: combines material from nodebestpractices (CC BY-SA 4.0), system-design-primer (CC BY 4.0) and OWASP (CC BY-SA 4.0); the file as a whole is distributed under CC BY-SA 4.0.
- Twelve-factor app: https://12factor.net/
- Semantic versioning: https://semver.org/

### Changelog

- 1.3.5 (2026-12-19) — Version history moved to `references/changelog.md` for size headroom. Rules and notices unchanged.
- Full version history: `references/changelog.md`.

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/changelog.md`
- `references/devops.md`
- `references/error-handling.md`
- `references/performance.md`
- `references/production-security-docker.md`
- `references/structure-and-style.md`
- `references/testing.md`

Find them in a `references/` folder next to this skill: `.claude/skills/nodejs-quality/`, `.agents/skills/nodejs-quality/`, `.cline/skills/nodejs-quality/`, or `skills/*/nodejs-quality/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
