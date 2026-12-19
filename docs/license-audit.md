# License audit — TO VERIFY rows

Source: `THIRD_PARTY_NOTICES.md` (21 rows, 15 marked TO VERIFY; the 16th
grep hit is the header explanation). No license below is guessed. A row
leaves TO VERIFY only when Edsiel confirms the cited license text himself.
Dependent skills found by searching `skills/**/SKILL.md` for the source
name/author; team skills (audit-team, fix-team) mention sources only
through the specialists they run.

| # | Source | Dependent skill(s) | Exact human check | Disposition |
|---|---|---|---|---|
| 1 | Leonxlnx/taste-skill | design-taste-frontend | Open https://github.com/Leonxlnx/taste-skill LICENSE file; note license name + attribution terms | keep after verification |
| 2 | Microsoft Playwright CLI | playwright-cli | Open https://github.com/microsoft/playwright-cli LICENSE; confirm it covers distilled rules, not just code | keep after verification |
| 3 | goldbergyoni/nodebestpractices | nodejs-quality | Open repo LICENSE; check whether content (not only code) is licensed and attribution required | keep after verification |
| 4 | donnemartin/system-design-primer | system-design | Open repo LICENSE; primer content license may differ from code license — check both | keep after verification |
| 5 | thedaviddias/Front-End-Checklist | frontend-performance | Open repo LICENSE; confirm checklist text reuse terms | keep after verification |
| 6 | GSAP (GreenSock) | motion-design (mentions: motion-scroll, ui-ux-pro-max, vengeance-ui) | GSAP has its own license (not plain OSS): read https://gsap.com/licensing / repo LICENSE; check distilled-rules use | rewrite in own words |
| 7 | obra/superpowers | brainstorming, writing-plans | Open repo LICENSE; confirm skill-text reuse terms | keep after verification |
| 8 | unclebob/ub-mode | ub-mode | Open repo LICENSE; if none exists, no license = all rights reserved by default | rewrite in own words |
| 9 | OWASP | owasp-top10, api-security | Check https://owasp.org/Top10/ license footer (CC terms) and attribution wording required | keep after verification |
| 10 | Lenis | motion-scroll (mention: motion-entrance) | Open https://github.com/darkroomengineering/lenis LICENSE | keep after verification |
| 11 | MediaPipe Hand Landmarker | motion-widgets | Read Google MediaPipe terms at https://developers.google.com/mediapipe; docs vs model/code license differ | keep after verification |
| 12 | Strategy Fox "10 UX States" reel | ux-edge-states | No citable license exists in repo; find original reel/creator terms, or treat list as unlicensed | rewrite in own words |
| 13 | Code Crack "12 API Security Rules" reel | api-security (rules 1-12) | No citable license; find original creator terms, or treat as unlicensed | rewrite in own words |
| 14 | Fowler, Refactoring; Feathers, Working Effectively with Legacy Code | refactor | Books: cited vocabulary/method only, nothing vendored; confirm no verbatim text beyond short terms | keep after verification |
| 15 | Official docs (Elastic, Firebase, MongoDB, MySQL, SQLite, Supabase/PostgreSQL, Prisma/Drizzle, Flutter, Next.js) | elasticsearch-patterns, firebase-principles, mongodb-principles, mysql-principles, sqlite-principles, supabase-principles, prisma-drizzle-orm, flutter-principles, nextjs-principles | Per vendor: docs terms of use (9 separate checks); facts/rules distilled, no copied prose — verify per skill Sources | keep after verification |

Notes:
- No row is marked plain "keep": every row needs the check above first.
- No skill content was edited in this task; dispositions are proposals
  for Edsiel's decision, especially the 4 "rewrite in own words" rows.
- "remove skill" was not assigned to any row: each has a rewrite or
  verification path that keeps the skill. Edsiel can override.

## Evidence (unverified by a human)

Fetched 2026-12-19. Evidence only: no disposition or TO VERIFY status
changed. Edsiel must read the real text before any row clears.

| # | Source | URL fetched | License text found | What it allows (plain line) |
|---|---|---|---|---|
| 1 | Leonxlnx/taste-skill | https://github.com/Leonxlnx/taste-skill/blob/main/LICENSE | "MIT License" | Copy/adapt/publish with copyright+license notice kept. |
| 2 | Microsoft Playwright CLI | https://github.com/microsoft/playwright-cli/blob/main/LICENSE | "Apache License" / "Version 2.0, January 2004" | Reproduce/distribute derivatives with license, notices, change marks. |
| 3 | goldbergyoni/nodebestpractices | https://github.com/goldbergyoni/nodebestpractices/blob/master/LICENSE | "Creative Commons Attribution-ShareAlike 4.0 International Public License" | Adapt with attribution; adaptations share-alike. FLAG: share-alike may affect distilled text. |
| 4 | donnemartin/system-design-primer | https://github.com/donnemartin/system-design-primer/blob/master/LICENSE.txt | "Creative Commons Attribution 4.0 International License (CC BY 4.0)" | Adapt/publish with attribution. |
| 5 | thedaviddias/Front-End-Checklist | https://github.com/thedaviddias/Front-End-Checklist/blob/main/LICENSE | "MIT License" | Copy/adapt/publish with notice kept. |
| 6 | GSAP (GreenSock) | https://gsap.com/community/standard-license/ | "Standard License - GSAP" / "Standard 'No Charge' GSAP License" | Use/reproduce/display/implement for permitted web uses, commercial included; no competing no-code visual-animation tool, no notice removal; not open-source, no express modify/sublicense grant found. |
| 7 | obra/superpowers | https://github.com/obra/superpowers/blob/main/LICENSE | "MIT License" | Copy/adapt/publish/sublicense with notice kept. |
| 8 | unclebob/ub-mode | https://github.com/unclebob/ub-mode | "MIT License (MIT)"; "MIT License / Copyright (c) 2026 Robert C. Martin" | Copy/adapt/publish with notice kept. Note: repo now has LICENSE (older no-license reports superseded). |
| 9 | OWASP | https://owasp.org/Top10/2025/ | Footer: "This work is licensed under a Creative Commons Attribution 3.0 Unported License" | Adapt with attribution. FLAG: repo LICENSE reported CC BY-SA 4.0 (share-alike) — conflict for Edsiel to resolve. |
| 10 | Lenis | https://github.com/darkroomengineering/lenis | "MIT License (MIT)"; "MIT © darkroom.engineering" | Copy/adapt/publish with notice kept. |
| 11 | MediaPipe | https://developers.google.com/edge/mediapipe/solutions/agents | "license: Apache-2.0 (SDK); some models have their own terms"; "Licensed under the Apache License, Version 2.0" | SDK derivatives/distribution with notices; individual models may differ. Docs pages CC BY 4.0, code samples Apache 2.0. |
| 12 | Strategy Fox reel | no citable URL in repo — not fetched | No upstream license found to fetch | No license found = all rights reserved by default; rewrite path. |
| 13 | Code Crack reel | no citable URL in repo — not fetched | No upstream license found to fetch | No license found = all rights reserved by default; rewrite path. |
| 14 | Fowler / Feathers books | https://refactoring.com/catalog (pointer only) | Books: no fetchable license — not fetched | Cited vocabulary/method only; confirm no verbatim text. |
| 15.1 | Elastic | https://www.elastic.co/licensing/elastic-license | "Elastic License 2.0" | Copy/distribute/derivatives; no hosted service offering substantial features, no notice removal. |
| 15.2 | Firebase | https://firebase.google.cn/terms | "Terms of Service for Firebase Services" | Per-service terms apply; no blanket license. (.com page not fetched.) |
| 15.3 | MongoDB | https://www.mongodb.com/products/self-managed/community-edition | "Server Side Public License (SSPL)" | Use/modify/redistribute; offering as service requires open-sourcing service software or commercial license. Full text not fetched. |
| 15.4 | MySQL | https://www.mysql.com/products/community/ | "GNU General Public License (GPL)"; GPLv2 per Oracle licensing doc | Free distribution under GPLv2. Commercial terms not fetched. |
| 15.5 | SQLite | https://sqlite.org/src/doc/tip/LICENSE.md | "SQLite Is Public Domain" | Copy/modify/publish/sell for any purpose, no license required. |
| 15.6 | Supabase / PostgreSQL | https://supabase.com/terms ; https://www.postgresql.org/about/licence/ | Supabase "Terms of Service"; "PostgreSQL License" | Supabase hosted use internal only; PostgreSQL copy/modify/distribute with copyright+license paragraphs kept. |
| 15.7 | Prisma / Drizzle | https://github.com/prisma/orm/blob/main/LICENSE ; https://github.com/drizzle-team/drizzle-orm | Prisma "Apache License, Version 2.0"; Drizzle "Apache License 2.0 (Apache-2.0)" (repo details) | Prisma derivatives/distribution with notices; Drizzle full text not fetched. |
| 15.8 | Flutter | https://github.com/flutter/flutter | "BSD 3-Clause (BSD-3-Clause)" (repo details) | Free/open source; SDK use under Google Terms. Full LICENSE text not fetched. |
| 15.9 | Next.js | https://github.com/vercel/next.js/ | "MIT License (MIT)" (repo details) | License name only; full text not fetched. |

## Findings needing a human decision

Read-only check 2026-12-19, branch `license-rewrite-round`. No skill
text edited, no disposition changed, no TO VERIFY mark changed.
"Adapted" below = every rule whose own *Source:* line cites the
upstream; rule titles listed so Edsiel can see the full scope without
opening each file. Upstream READMEs fetched 2026-12-19 for comparison
(nodebestpractices license shown CC-BY-SA-4.0; primer headings match
the system-design rule topics; ub-mode license shown MIT).

### 1. nodejs-quality vs goldbergyoni/nodebestpractices (CC BY-SA 4.0 evidence)

93 numbered rules in references/, each distilled from the upstream
(per-rule *Source:* citations; 79 mentions of the repo across the
skill, plus 10 system-design-primer and 6 OWASP mentions in
performance.md):

- `skills/backend/nodejs-quality/references/devops.md` (12 rules): Ship small base images; Prefer COPY over ADD; keep builds reproducible; Run unprivileged and inspect what you ship; Handle SIGTERM gracefully — don't let npm swallow it; Expose health checks so the platform routes around sickness; Keep a private ops endpoint — locked to admins; Tag every log line with a request ID; Log structured, with context; Cap memory and hunt leaks; Monitor the four golden signals; save APM for scale; Pin the base image — never `FROM x:latest`; Cache dependencies in CI — don't reinstall the world on every push (general practice).
- `skills/backend/nodejs-quality/references/error-handling.md` (10 rules): Use async/await (or promises) for async errors — never callbacks; Throw one AppError type with name, HTTP code, and an `isOperational` flag — never strings, never a different class per error; Handle errors in one centralized handler object — never inside middleware; Document API errors in OpenAPI/Swagger (or GraphQL schema); Subscribe to `uncaughtException` and `unhandledRejection`; crash on untrusted errors, log-and-continue on operational ones; Use a mature logger (Pino), never `console.log`; Test error flows, not just happy paths; Fail fast: validate arguments at the top of every function with a dedicated library (Joi/Zod/validator); Always `return await` a promise before returning it, and declare the returning function `async`; Subscribe to the `'error'` event on EventEmitters and streams — try/catch cannot catch them.
- `skills/backend/nodejs-quality/references/performance.md` (19 rules): Never block the event loop; Prefer native methods over utility libraries; Put a cache in front of the database; Use cache-aside with a TTL — and know its tradeoffs; Build retries on idempotent operations; Apply backpressure; retry with exponential backoff; Pool expensive connections; Know your latency numbers; Distinguish performance from scalability problems; Watch the four golden signals; Treat every check-then-act as a race; Lock the row when you read-then-write it; Prefer a conditional update over read-modify-write; Back "exactly once" with a unique constraint; Know your isolation level — the default is weaker than you think; Retry serialization failures and deadlocks — they are normal outcomes, not bugs; Lock rows in a consistent order to prevent deadlocks; Use advisory locks when the resource isn't a row; Write a test that races.
- `skills/backend/nodejs-quality/references/production-security-docker.md` (29 rules): Delegate CPU-heavy work to a reverse proxy — never do it in Node; Lock dependencies and install with `npm ci`; Guard uptime with the right tool for the host — one layer only; Utilize all CPU cores; Write production-ready code from day 1: twelve-factor, no env-branching in tests, `--trace-sync-io`; Pin the runtime: same Node version everywhere, LTS only, `NODE_ENV=production`; Design automated, atomic, zero-downtime deployments; Log to stdout/stderr only — never hard-code a log destination; Enforce security lint rules; Limit request payload size at the edge or in middleware; Never `eval`, `new Function`, or pass dynamic code to `setTimeout`/`setInterval` — and never `require()`/import a path built from user input; Never hand-roll regex on user input — use validator.js or check with safe-regex; Run untrusted/plugin code in a sandbox; Avoid child processes; when unavoidable, use `execFile` and sanitize input; Protect the npm supply chain: enable 2FA on npm/Yarn and never publish secrets; Validate redirect targets — never redirect to user-supplied URLs unchecked; Import built-ins with the `node:` protocol; Use multi-stage builds; Let the orchestrator replicate and restart — don't run PM2/cluster inside containers; Keep secrets and dev files out of the image: `.dockerignore` + no build-time secrets; Strip everything the runtime doesn't need; Set memory limits in BOTH Docker and V8; Order Dockerfile layers for caching: least-changed on top, app code at the bottom; Pin an explicit image reference — never `latest`; Scan the final image, not just dependencies; Lint the Dockerfile; Always send a response — never leave a request hanging; Keep functions small — one job per function; No magic numbers — name every constant.
- `skills/backend/nodejs-quality/references/structure-and-style.md` (14 rules): Structure by business components, not by technical role; Layer each component in 3 tiers: entry-points → domain → data-access; Wrap shared utilities as their own npm packages; Use environment-aware, secure, hierarchical config; Choose the framework on consequences, not hype; Use TypeScript for type safety — sparingly; Run ESLint + Prettier, plus Node-specific ESLint plugins; Name every function, including closures and callbacks; Follow naming conventions: `lowerCamelCase` for variables/functions, `UpperCamelCase` for classes, `UPPER_SNAKE_CASE` for globals/statics; Prefer `const`, then `let`, never `var`; Require modules at the top of the file, never inside functions; Give every module/folder an explicit entry point; Use `===`, never `==`; Never put side effects outside functions.
- `skills/backend/nodejs-quality/references/testing.md` (9 rules): Write API (component) tests first — before unit tests; Name every test in 3 parts and structure it AAA; Each test adds and acts on its own DB rows — no global fixtures/seeds; Tag tests so subsets can run alone; Measure coverage and fail the build below a threshold; Refactor regularly with static analysis in CI; Mock external HTTP services (nock/Mock-Server) and test middleware in isolation; Fixed port in production, randomized (ephemeral, port 0) in testing; Test all five outcomes of every flow.

Sources check (`skills/backend/nodejs-quality/SKILL.md` ### Sources):
attribution YES ("distilled from goldbergyoni/nodebestpractices",
per-rule citations); link YES (repo URL); license name NO (no
"CC BY-SA" anywhere in the skill); adapted note PARTIAL ("distilled"
implies adaptation, but no explicit "adapted from … under CC BY-SA
4.0" notice, and no share-alike statement).
Decision for Edsiel: add CC BY-SA 4.0 attribution + license link +
adapted/share-alike notice (skill and/or THIRD_PARTY_NOTICES), or
rewrite; confirm whether share-alike reaches the published package.

### 2. OWASP-dependent skills (CC BY 3.0 footer vs CC BY-SA 4.0 repo evidence)

- `owasp-top10`: all 10 rules adapted — the 10 category names
  (Broken Access Control; Cryptographic Failures; Injection; Insecure
  Design; Security Misconfiguration; Vulnerable Components;
  Authentication Failures; Software & Data Integrity Failures; Logging
  & Monitoring Failures; Server-Side Request Forgery) each with a
  one-sentence description and Fix line, per-rule OWASP URL.
- `api-security`: OWASP-cited rules 13 (CORS, API8:2023), 14
  (parameterized queries, A03:2021), 15 (public env prefix, API8:2023
  co-cited), 16 (mass assignment, API3:2023). Rules 1-12 are the
  Code Crack row, not OWASP.

Sources check: attribution YES (OWASP named, per-rule citations);
links YES (owasp.org URLs in both skills); license name NO (no CC
license named in either skill); adapted note NO.
Decision for Edsiel: resolve CC BY 3.0 vs CC BY-SA 4.0 conflict
first, then add the matching attribution/license/adapted notice.

### 3. system-design vs donnemartin/system-design-primer (CC BY 4.0 evidence)

68 numbered rules in references/, distilled from the primer
(per-rule citations; 71 primer mentions; also 2 nodebestpractices
mentions for rate limiting/APM):

- `skills/architecture/system-design/references/approach-cap-availability.md` (18 rules): Scope first; Sketch a high-level design; Design core components in depth; Scale last; Latency is time per action; throughput is actions per unit of time; Use back-of-the-envelope math; In a distributed system you can only guarantee two of consistency, availability, partition tolerance; Choose CP; Choose AP; Weak consistency; Eventual consistency; Strong consistency; Active-passive fail-over; Active-active fail-over; Fail-over costs real things; Availability is measured in 9s; Components in sequence multiply availability down; Components in parallel multiply availability up.
- `skills/architecture/system-design/references/async-communication-security.md` (12 rules): Move expensive work off the request path; Message queues; Task queues; Do not queue what should be synchronous; HTTP is a stateless request/response protocol; TCP guarantees delivery in order without corruption; RPC makes a remote call look like a local call; REST exposes data as resources via URIs + verbs + headers, stateless and cacheable; Choose by audience; Encrypt in transit and at rest. Sanitize all user inputs; Sequential throughput rules of thumb; Round-trip budget.
- `skills/architecture/system-design/references/data-layer.md` (17 rules): RDBMS transactions guarantee ACID; Master-slave replication; Master-master replication; Replication risks (both modes); Federation (functional partitioning); Sharding; Sharding risks; Denormalization; Benchmark and profile before optimizing; NoSQL = key-value, document, wide-column, or graph stores; data is denormalized and joins move into application code; most NoSQL lacks true ACID and favors eventual consistency; Key-value store (abstraction: hash table); Wide column store (abstraction: nested map); Choose SQL when; Cache at every layer; Prefer in-memory caches (Redis/Memcached) over file-based caching; Cache by query or by object; Cache-aside, write-through, write-behind, refresh-ahead.
- `skills/architecture/system-design/references/front-door-and-services.md` (21 rules): DNS translates domain names to IPs; Use the right record type; Use managed DNS routing policies when needed; DNS is a dependency and a risk; Serve static content (HTML/CSS/JS, photos, video) from a CDN; Push CDN; Pull CDN; CDN costs can be significant at scale; Put a load balancer in front of app servers and databases; Terminate SSL at the load balancer; Use session persistence (sticky sessions); Protect the load balancer itself; Layer 4 balancing; Prefer horizontal scaling (more commodity machines) over vertical scaling (one bigger machine); Use a reverse proxy to centralize internal services behind one public interface; Load balancer vs reverse proxy; Separate the web layer from the application (platform) layer; Follow the single responsibility principle; Use microservices as independently deployable, small, modular services; Use service discovery; Microservices cost complexity.

Sources check (`skills/architecture/system-design/SKILL.md`
### Sources): attribution YES ("distilled from
donnemartin/system-design-primer"); link YES; license name NO (no
"CC BY 4.0" in the skill); adapted note PARTIAL ("distilled", no
explicit adapted-under-CC-BY notice).
Decision for Edsiel: add CC BY 4.0 attribution + license link +
adapted note, then clear the row himself.

### 4. ub-mode LICENSE (MIT evidence)

Fetched evidence (row 8 above) quotes: "MIT License (MIT)" and
"MIT License / Copyright (c) 2026 Robert C. Martin". Repo page
2026-12-19 also shows License: MIT License (MIT), LICENSE file at
root.
MIT requires keeping, in all copies or substantial portions: the
copyright notice ("Copyright (c) 2026 Robert C. Martin") and the
permission notice (the MIT license text itself).
Current state: skill Sources names Robert C. Martin + repo link +
"Distilled from", but carries neither the copyright line nor the
MIT permission text; THIRD_PARTY_NOTICES row still TO VERIFY with
author named only.
Decision for Edsiel: if he accepts the fetched MIT evidence, add
copyright + permission notice (skill Sources and/or
THIRD_PARTY_NOTICES) and clear TO VERIFY himself; the planned
own-words rewrite then becomes optional, not required.

### Comply decision (Edsiel approved 2026-12-19)

Comply, not rewrite, for the findings above. Notices added to skill
Sources only: nodejs-quality (CC BY-SA 4.0 adapted/share-alike, plus
CC BY 4.0 primer and OWASP conflict notes), system-design (CC BY 4.0
adapted, CC BY-SA 4.0 nodebestpractices note), owasp-top10 and
api-security (OWASP attribution/adapted; CC BY 3.0 footer vs reported
CC BY-SA 4.0 conflict stated, unresolved), ub-mode (MIT copyright +
full permission notice). Rules and description lines unchanged.
THIRD_PARTY_NOTICES.md untouched: every TO VERIFY mark stays until
Edsiel reads the real LICENSE texts himself. Still open: OWASP
conflict resolution, share-alike reach confirmation, other 3 rewrites
(motion-design, api-security Code Crack rules, ub-mode now optional),
dedupe approval, real eval runs.

### Approvals recorded (Edsiel, 2026-12-19)

Edsiel approved shipping this stack with the license notices as
written: NOTICE.md carve-out, per-skill self-contained Sources
notices, combined-file CC BY-SA 4.0 statements, and the stricter
OWASP CC BY-SA 4.0 notice standing until he decides the
footer-vs-repo question himself. Share-alike material ships as
noticed; no lawyer review was obtained.

- Dedupe: REJECTED for now — generated skill copies stay
  (docs/dedupe-plan.md not approved; runtimes keep their copies).
- Real eval runs: LATER — scores stay NOT RUN, none invented.
- Remaining rewrites (motion-design GSAP, api-security Code Crack
  rules 1-12): later round, not blocking this stack.
- THIRD_PARTY_NOTICES.md TO VERIFY marks: unchanged. Edsiel has
  not yet read the real LICENSE texts himself, so no row is
  cleared by this approval.
