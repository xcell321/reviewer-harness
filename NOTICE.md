# NOTICE

The reviewer-harness package is licensed under the MIT License (see
`LICENSE`), **except** for the adapted material listed below. The files
listed in this notice contain material adapted from the named sources
under their Creative Commons licenses; that adapted material is **not
covered by this package's MIT license** and stays under the source
license named for it. License names below are quoted from the upstream
license texts fetched on 2026-12-19. The evidence table
(`docs/license-audit.md`) and `THIRD_PARTY_NOTICES.md` live in the
source repository only; they are not shipped in the npm package.
Rows there remain marked TO VERIFY until Edsiel reads the real
license texts himself; nothing in this notice marks any row verified.

## goldbergyoni/nodebestpractices — CC BY-SA 4.0

Adapted from Node.js best practices by goldbergyoni
(https://github.com/goldbergyoni/nodebestpractices), licensed under
Creative Commons Attribution-ShareAlike 4.0 International
(CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/
(upstream LICENSE:
https://github.com/goldbergyoni/nodebestpractices/blob/master/LICENSE).
Changes were made: rules were distilled, reworded, and reorganized.
The adapted material is shared under CC BY-SA 4.0 (share-alike).

Shipped files containing this adapted material:

- `skills/backend/nodejs-quality/SKILL.md`
- `skills/backend/nodejs-quality/references/devops.md`
- `skills/backend/nodejs-quality/references/error-handling.md`
- `skills/backend/nodejs-quality/references/performance.md`
- `skills/backend/nodejs-quality/references/production-security-docker.md`
- `skills/backend/nodejs-quality/references/structure-and-style.md`
- `skills/backend/nodejs-quality/references/testing.md`
- `skills/architecture/system-design/SKILL.md` (rate-limiting / APM rules)
- `skills/quality/refactor/SKILL.md` (structure-by-component rule, via nodejs-quality)

## donnemartin/system-design-primer — CC BY 4.0

Adapted from System design primer by donnemartin
(https://github.com/donnemartin/system-design-primer), licensed under
Creative Commons Attribution 4.0 International (CC BY 4.0):
https://creativecommons.org/licenses/by/4.0/ (upstream LICENSE:
https://github.com/donnemartin/system-design-primer/blob/master/LICENSE.txt).
Changes were made: rules were distilled, reworded, and reorganized.

Shipped files containing this adapted material:

- `skills/architecture/system-design/SKILL.md`
- `skills/architecture/system-design/references/approach-cap-availability.md`
- `skills/architecture/system-design/references/async-communication-security.md`
- `skills/architecture/system-design/references/data-layer.md`
- `skills/architecture/system-design/references/front-door-and-services.md`
- `skills/backend/nodejs-quality/SKILL.md` (in part)
- `skills/backend/nodejs-quality/references/performance.md` (cache / latency / scalability rules)

## OWASP — CC BY-SA 4.0 (stricter of the two fetched statements)

Adapted from OWASP material (https://owasp.org/Top10/), licensed under
Creative Commons Attribution-ShareAlike 4.0 International
(CC BY-SA 4.0): https://creativecommons.org/licenses/by-sa/4.0/
(upstream LICENSE: https://github.com/OWASP/Top10/blob/master/LICENSE,
title line fetched 2026-12-19: "Creative Commons
Attribution-ShareAlike 4.0 International Public License"). The OWASP
Top 10 site footer fetched the same day states: "This work is licensed
under a Creative Commons Attribution 3.0 Unported License"
(https://owasp.org/Top10/2025/). Until Edsiel decides otherwise, the
adapted material here is noticed under the stricter license,
CC BY-SA 4.0 (share-alike). Changes were made: distilled and reworded.

Shipped files containing this adapted material:

- `skills/security/owasp-top10/SKILL.md` (all 10 categories)
- `skills/security/api-security/SKILL.md` (OWASP-cited rules 13-16)
- `skills/backend/nodejs-quality/SKILL.md` (OWASP-cited rules)
- `skills/backend/nodejs-quality/references/performance.md` (OWASP Cheat Sheet Series race-condition rules)

## Combined files

These files combine adapted material from more than one source above,
under different licenses:

- `skills/architecture/system-design/SKILL.md` combines material from donnemartin/system-design-primer (CC BY 4.0) and goldbergyoni/nodebestpractices (CC BY-SA 4.0), and the file as a whole is distributed under CC BY-SA 4.0.
- `skills/backend/nodejs-quality/SKILL.md` combines material from goldbergyoni/nodebestpractices (CC BY-SA 4.0), donnemartin/system-design-primer (CC BY 4.0) and OWASP (CC BY-SA 4.0), and the file as a whole is distributed under CC BY-SA 4.0.
- `skills/backend/nodejs-quality/references/performance.md` combines material from goldbergyoni/nodebestpractices (CC BY-SA 4.0), donnemartin/system-design-primer (CC BY 4.0) and OWASP (CC BY-SA 4.0), and the file as a whole is distributed under CC BY-SA 4.0.

## Generated copies

The files above are the sources shipped in the npm package. `reviewer
sync` regenerates copies of these skills into each runtime bundle
(`.claude/skills`, `.agents/skills`, `.cline/skills`, `.github/skills`,
`.qoder/skills`) and command files (`.claude/commands`,
`.opencode/commands`) in this repo and in user projects. Those copies
carry the same adapted material under the same licenses. The generated
copies currently in this repo (not part of the npm tarball) are:

- `.agents/skills/api-security/SKILL.md`
- `.agents/skills/nodejs-quality/SKILL.md`
- `.agents/skills/nodejs-quality/references/devops.md`
- `.agents/skills/nodejs-quality/references/error-handling.md`
- `.agents/skills/nodejs-quality/references/performance.md`
- `.agents/skills/nodejs-quality/references/production-security-docker.md`
- `.agents/skills/nodejs-quality/references/structure-and-style.md`
- `.agents/skills/nodejs-quality/references/testing.md`
- `.agents/skills/owasp-top10/SKILL.md`
- `.agents/skills/refactor/SKILL.md`
- `.agents/skills/system-design/SKILL.md`
- `.agents/skills/system-design/references/approach-cap-availability.md`
- `.agents/skills/system-design/references/async-communication-security.md`
- `.agents/skills/system-design/references/data-layer.md`
- `.agents/skills/system-design/references/front-door-and-services.md`
- `.claude/commands/api-security.md`
- `.claude/commands/nodejs-quality.md`
- `.claude/commands/owasp-top10.md`
- `.claude/commands/refactor.md`
- `.claude/commands/system-design.md`
- `.claude/skills/api-security/SKILL.md`
- `.claude/skills/nodejs-quality/SKILL.md`
- `.claude/skills/nodejs-quality/references/devops.md`
- `.claude/skills/nodejs-quality/references/error-handling.md`
- `.claude/skills/nodejs-quality/references/performance.md`
- `.claude/skills/nodejs-quality/references/production-security-docker.md`
- `.claude/skills/nodejs-quality/references/structure-and-style.md`
- `.claude/skills/nodejs-quality/references/testing.md`
- `.claude/skills/owasp-top10/SKILL.md`
- `.claude/skills/refactor/SKILL.md`
- `.claude/skills/system-design/SKILL.md`
- `.claude/skills/system-design/references/approach-cap-availability.md`
- `.claude/skills/system-design/references/async-communication-security.md`
- `.claude/skills/system-design/references/data-layer.md`
- `.claude/skills/system-design/references/front-door-and-services.md`
- `.cline/skills/api-security/SKILL.md`
- `.cline/skills/nodejs-quality/SKILL.md`
- `.cline/skills/nodejs-quality/references/devops.md`
- `.cline/skills/nodejs-quality/references/error-handling.md`
- `.cline/skills/nodejs-quality/references/performance.md`
- `.cline/skills/nodejs-quality/references/production-security-docker.md`
- `.cline/skills/nodejs-quality/references/structure-and-style.md`
- `.cline/skills/nodejs-quality/references/testing.md`
- `.cline/skills/owasp-top10/SKILL.md`
- `.cline/skills/refactor/SKILL.md`
- `.cline/skills/system-design/SKILL.md`
- `.cline/skills/system-design/references/approach-cap-availability.md`
- `.cline/skills/system-design/references/async-communication-security.md`
- `.cline/skills/system-design/references/data-layer.md`
- `.cline/skills/system-design/references/front-door-and-services.md`
- `.github/skills/api-security/SKILL.md`
- `.github/skills/nodejs-quality/SKILL.md`
- `.github/skills/nodejs-quality/references/devops.md`
- `.github/skills/nodejs-quality/references/error-handling.md`
- `.github/skills/nodejs-quality/references/performance.md`
- `.github/skills/nodejs-quality/references/production-security-docker.md`
- `.github/skills/nodejs-quality/references/structure-and-style.md`
- `.github/skills/nodejs-quality/references/testing.md`
- `.github/skills/owasp-top10/SKILL.md`
- `.github/skills/refactor/SKILL.md`
- `.github/skills/system-design/SKILL.md`
- `.github/skills/system-design/references/approach-cap-availability.md`
- `.github/skills/system-design/references/async-communication-security.md`
- `.github/skills/system-design/references/data-layer.md`
- `.github/skills/system-design/references/front-door-and-services.md`
- `.opencode/commands/api-security.md`
- `.opencode/commands/nodejs-quality.md`
- `.opencode/commands/owasp-top10.md`
- `.opencode/commands/refactor.md`
- `.opencode/commands/system-design.md`
- `.qoder/skills/api-security/SKILL.md`
- `.qoder/skills/nodejs-quality/SKILL.md`
- `.qoder/skills/nodejs-quality/references/devops.md`
- `.qoder/skills/nodejs-quality/references/error-handling.md`
- `.qoder/skills/nodejs-quality/references/performance.md`
- `.qoder/skills/nodejs-quality/references/production-security-docker.md`
- `.qoder/skills/nodejs-quality/references/structure-and-style.md`
- `.qoder/skills/nodejs-quality/references/testing.md`
- `.qoder/skills/owasp-top10/SKILL.md`
- `.qoder/skills/refactor/SKILL.md`
- `.qoder/skills/system-design/SKILL.md`
- `.qoder/skills/system-design/references/approach-cap-availability.md`
- `.qoder/skills/system-design/references/async-communication-security.md`
- `.qoder/skills/system-design/references/data-layer.md`
- `.qoder/skills/system-design/references/front-door-and-services.md`

## Mentions only — no adapted material

These shipped files name or link the sources above (for example, to
point at the specialist skills) but contain no adapted text from them,
so no carve-out applies to them:

- `skills/workflow/audit-team/SKILL.md`
- `skills/workflow/fix-team/SKILL.md`
- `skills/workflow/fix-team/references/agent-briefs.md`
