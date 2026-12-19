---
name: system-design
description: '68 system design rules distilled from system-design-primer (377k stars) — CAP tradeoffs, load balancing, database scaling, availability math, and how the pieces of a real SaaS fit together.'
---

## Skill: system-design

### Purpose

68 system design rules for designing or reviewing a system's architecture — CAP tradeoffs, load balancing, database scaling, availability math, and how the pieces of a real SaaS fit together.
It prevents designing without constraints and scaling by guesswork: scope first, name the trade-off, and scale last.

### When to use

When to use: designing or reviewing a system's architecture — a new app, a growing service, or any time the question is "how do the pieces fit and scale?" rather than "why is this endpoint slow?" Apply when choosing databases, splitting services, adding caching layers, or planning for traffic growth.

| Trigger | Example |
| --- | --- |
| Designing a new app or service architecture | "Design the architecture for a new app" |
| Reviewing how a growing service fits and scales | "How do the pieces fit and scale?" |
| Choosing databases, splitting services, or adding caching layers | "Should we shard, cache, or split this service?" |
| Planning for traffic growth | "Plan for ten times the current traffic" |

Do NOT use when: the question is why this endpoint is slow — `nodejs-quality` owns backend performance patterns for that case. Security depth belongs to `owasp-top10` and `api-security`, and REST contract design belongs to `api-design`.

### Rules

Every rule below is distilled from donnemartin/system-design-primer (cited per rule). Nothing here is invented — if the primer doesn't cover a topic, it is labeled "general practice" instead. Pairs with `nodejs-quality` (its Backend Performance section: caching patterns, latency numbers, backpressure, golden signals) — this skill covers the architecture around it.


- Scope first, sketch the design, go deep on core components, scale last; every choice is a trade-off — name what you give up.
- Name the CAP choice, availability target, and database scaling plan before shipping; use the quick check below.

### Reference files (open only when needed)

The detailed playbook is split into files next to this one. Open a file only when its trigger applies; the core rules above always apply.

| File | Open it when |
| --- | --- |
| `references/approach-cap-availability.md` | scoping a design, CAP CP vs AP choice, or availability targets and failure design. |
| `references/front-door-and-services.md` | DNS/CDN, load balancing, reverse proxies, or splitting the application layer into services. |
| `references/data-layer.md` | database scaling, SQL vs NoSQL choice, or caching layers. |
| `references/async-communication-security.md` | queues and async work, service communication, security basics, or sizing numbers. |
### Quick check before shipping
- [ ] Constraints scoped first (users, volume, requests/sec, read-to-write ratio)
- [ ] CAP choice named (CP vs AP) with the reason written down
- [ ] Availability target named in 9s; single points of failure identified
- [ ] Static content on a CDN; SSL terminated at the load balancer
- [ ] Servers stateless; sessions in a centralized store
- [ ] Database scaling named (replication vs federation vs sharding) with its risks
- [ ] SQL vs NoSQL choice justified against the decision table (rule 52)
- [ ] Slow work moved off the request path (message/task queue)
- [ ] Internal vs public communication chosen (RPC vs REST)
- [ ] Secrets encrypted in transit and at rest; inputs sanitized; queries parameterized

### Learn more (official sources)
- System design primer (377k stars): https://github.com/donnemartin/system-design-primer
- CAP theorem revisited: https://robertgreiner.com/cap-theorem-revisited/
- Node.js best practices (rate limiting, APM): https://github.com/goldbergyoni/nodebestpractices

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Constraints scoped first (users, volume, requests/sec, read-to-write ratio)
- [ ] CAP choice named (CP vs AP) with the reason written down
- [ ] Availability target named in 9s; single points of failure identified
- [ ] Static content on a CDN; SSL terminated at the load balancer
- [ ] Servers stateless; sessions in a centralized store
- [ ] Database scaling named (replication vs federation vs sharding) with its risks
- [ ] SQL vs NoSQL choice justified against the decision table (rule 52)
- [ ] Slow work moved off the request path (message/task queue)
- [ ] Internal vs public communication chosen (RPC vs REST)
- [ ] Secrets encrypted in transit and at rest; inputs sanitized; queries parameterized

### Examples

**Do:** scope the constraints first (users, volume, requests/second, read-to-write ratio), sketch the high-level design and justify each component, then scale last against the bottlenecks.

**Do not:** pick the stack first and design without constraints — a design without constraints is guesswork.

### Sources

Every rule cites its source inline (the *Source:* line under each rule).

- Adapted from System design primer by donnemartin: https://github.com/donnemartin/system-design-primer — licensed under Creative Commons Attribution 4.0 International (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/. Changes: distilled, reworded, reorganized; not covered by this package's MIT license.
- CAP theorem revisited: https://robertgreiner.com/cap-theorem-revisited/
- Adapted in part from Node.js best practices by goldbergyoni (rate limiting, APM): https://github.com/goldbergyoni/nodebestpractices — licensed under Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/. Changes: distilled and reworded; shared under CC BY-SA 4.0 (share-alike), not covered by this package's MIT license. see NOTICE.md in the reviewer-harness package.
- Combined file: this file combines material from system-design-primer (CC BY 4.0) and nodebestpractices (CC BY-SA 4.0), and the file as a whole is distributed under CC BY-SA 4.0.

### Changelog

- 1.3.4 (2026-12-19) — Combined-file license statement in Sources. Rules unchanged.

- 1.3.3 (2026-12-19) — Sources notices self-contained per source (name, license, link, adapted, MIT carve-out). Rules unchanged.

- 1.3.2 (2026-12-19) — NOTICE.md carve-out line added to Sources. Rules unchanged.

- 1.3.1 (2026-12-19) — License notices added to Sources (CC BY 4.0 adapted for system-design-primer; CC BY-SA 4.0 for nodebestpractices mentions). Rules unchanged.

- 1.3.0 (2026-12-18) — Split into a core SKILL.md plus `references/` files that load on demand; content moved unchanged, plus a short core-rules summary and a reference index.

- 1.1.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/approach-cap-availability.md`
- `references/async-communication-security.md`
- `references/data-layer.md`
- `references/front-door-and-services.md`

Find them in a `references/` folder next to this skill: `.claude/skills/system-design/`, `.agents/skills/system-design/`, `.cline/skills/system-design/`, or `skills/*/system-design/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
