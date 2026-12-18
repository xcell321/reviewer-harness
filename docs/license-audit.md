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
