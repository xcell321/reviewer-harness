---
name: sqlite-principles
description: SQLite production rules covering WAL pragmas, single-writer discipline, Litestream backup, Turso edge replicas, and Postgres graduation criteria. Excludes multi-writer cluster design.
version: 1.3.0
department: database
ownerAgent: gimli
triggerCommand: /sqlite-principles
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
---

# SQLite Principles

## Purpose

SQLite production rules covering WAL pragmas, single-writer discipline, Litestream backup, Turso edge replicas, and Postgres graduation criteria: deployments with tuned pragmas, safe backups, and honest scale limits. It prevents locked-database errors, silent corruption on network mounts, and unbacked single files.

## When to use

| Trigger | Example |
| --- | --- |
| "Run this service on SQLite" | Core trigger. |
| "Fix database-is-locked errors" | Core trigger. |
| "/sqlite-principles" | Slash command trigger. |

Do NOT use when: the work needs multi-writer clusters or a Postgres fleet — Postgres graduation and planner guidance belong to `supabase-principles`; MySQL schema and index design belongs to `mysql-principles`; MongoDB collection modeling belongs to `mongodb-principles`; executing schema migrations belongs to `database-migration`.

## Rules

## 0. Identity

- **Role:** Data Modeler. Owns embedded data shapes with single-file discipline and explicit scale exits.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Data Modeler).
- **Seniority bar:** Staff (Appendix B). Records why WAL plus busy timeout beats default journaling (readers never block writers, rejected out-of-box settings), why local disk beats network mounts (locking guarantees depend on it, rejected NFS placements), and why Postgres graduation waits for measured multi-writer need.
- **Authority:** Tier-5 normative skill for `skills/database/sqlite-principles/`. Owns pragma, backup, and replication guidance.
- **Must not define:** Multi-writer cluster design; client-server administration.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale state), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                            |
| --- | ---------------- | ------------------------------------------------------------------------------------------------ |
| 1   | Task             | Produce SQLite deployments with tuned pragmas, safe backups, and honest scale limits.            |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                 |
| 3   | Output Format    | Deployment plan with pragmas, backup, replica, and graduation notes.                             |
| 4   | Constraints      | WAL mode mandatory. Local disk only. Zero em dashes. Single writer acknowledged.                 |
| 5   | Input            | Workload shape, write concurrency, durability needs, deploy targets.                             |
| 6   | Context          | Prevents locked-database errors, silent corruption on network mounts, and unbacked single files. |
| 7   | Audience         | Backend, mobile, and edge engineers shipping embedded data.                                      |
| 8   | Success Criteria | Pragmas set; backups stream; limits documented; plan approved before deploy.                     |
| 9   | Examples         | See Section 10.                                                                                  |

## 2. Trigger Matrix

| Trigger                         | Fire? | Notes                         |
| ------------------------------- | ----- | ----------------------------- |
| "Run this service on SQLite"    | YES   | Core trigger.                 |
| "Fix database-is-locked errors" | YES   | Core trigger.                 |
| "/sqlite-principles"            | YES   | Slash command trigger.        |
| "Cluster writes across regions" | NO    | Out of scope; needs Postgres. |
| "Administer our Postgres fleet" | NO    | Route to postgres skill.      |

## 3. Execution Workflow

### Step 1: Tune Pragmas for the Workload

- **Action:** Set WAL journal mode, NORMAL synchronous, foreign keys per connection, 5-second busy timeout, and sized cache with memory temp store. Batch writes in single transactions for 10x to 100x throughput.
- **Input:** Workload shape and durability needs.
- **Stop Condition:** Halt when the file sits on network storage; require local disk.
- **Validation:** Pragma set recorded with rationale per item.

### Step 2: Stream Backups Continuously

- **Action:** Ship WAL frames to object storage with Litestream for near-zero recovery points. Schedule vacuum-into rebuilds on write-heavy files.
- **Input:** Durability needs from user.
- **Stop Condition:** Halt when no backup path exists; mark as blocking.
- **Validation:** Restore rehearsed with measured recovery point.

### Step 3: Replicate Honestly and Exit Cleanly

- **Action:** Serve edge reads with embedded replicas syncing to a primary, funnel writers through one connection, and document Postgres graduation triggers (multi-writer pressure, 100GB analytics, row-level security needs).
- **Input:** Deploy targets and growth projections.
- **Stop Condition:** Halt when multi-writer needs meet single-file deployment; require Postgres plan.
- **Validation:** Replica map plus graduation criteria recorded.

### Step 4: Handoff and Human Review

- **Action:** Present the plan and request approval before deploy.
- **Input:** Completed plan.
- **Stop Condition:** Await user approval.
- **Validation:** Approval recorded; zero production writes performed.

## 4. Output Specification

The blueprint below is the approval-gate summary only. Once approved, output is code — the actual code/diff, never a description of it (see Output — code first).

```markdown
# SQLite Plan

- **Pragmas:** [Tuned set with rationale]
- **Backup:** [Streaming path with recovery point]
- **Replicas:** [Topology with writer funnel]
- **Exit:** [Postgres graduation triggers]
```

## Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

## 5. Validation Gate

- [ ] WAL plus timeout pragmas set.
- [ ] Backups stream with rehearsed restore.
- [ ] File lives on local disk.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before deploy.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Shipping default pragmas without backup paths.
- **Over-execution threshold:** Clustering writes unprompted.
- **Calibration default:** Single file first; graduate on measured pressure.

## 7. Anti-Pattern Compliance

| Step | Prevents AP             | Mechanism                         |
| ---- | ----------------------- | --------------------------------- |
| 1    | AP-1 (vague task)       | Requires workload shape first.    |
| 2    | AP-26 (no scope)        | Bounds writers to one funnel.     |
| 3    | AP-28 (no stop)         | Documents graduation triggers.    |
| 4    | AP-45 (no human review) | Halts for approval before deploy. |

## 8. Versioning & Changelog

- **Version:** 1.0.0
- **Changelog:**
  - `1.0.0` (2026-09-26) - Initial release closing the embedded data gap.

## 9. Portability Matrix

| Runtime     | Status   | Notes                           |
| ----------- | -------- | ------------------------------- |
| Claude Code | verified | Direct slash command execution. |
| Cursor      | verified | Rules and prompt loading.       |
| Copilot     | verified | Custom instructions support.    |
| Windsurf    | verified | Cascade flow integration.       |
| Kiro        | verified | Steering model execution.       |
| Cline       | verified | Task step-by-step flow.         |
| Raw API     | verified | Model-agnostic execution.       |

## 10. Examples

**Input:** "Our edge API hammers Postgres for cacheable reads."
**Output:** Plan with WAL-tuned SQLite, Litestream backups, embedded read replicas, and Postgres graduation triggers.

## Engine-specific rules

- Enable WAL (PRAGMA journal_mode=WAL) for reader+writer concurrency; still exactly one writer at a time. Never put a writable DB on a network filesystem.
- Batch writes in one transaction; one transaction per row is the usual 'SQLite is slow' cause. Use prepared statements with bound parameters.
- EXPLAIN QUERY PLAN: SEARCH USING INDEX good, SCAN on a big table bad, USING COVERING INDEX best, USE TEMP B-TREE means the sort is not index-served.
- Run ANALYZE after bulk changes (feeds sqlite_stat1); PRAGMA optimize before closing long-lived connections.
- Per-connection pragmas (foreign_keys=ON, busy_timeout) must be set on every connection; journal_mode=WAL persists in the file.

## Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] WAL plus timeout pragmas set.
- [ ] Backups stream with rehearsed restore.
- [ ] File lives on local disk.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before deploy.

## Examples

**Do:** "Our edge API hammers Postgres for cacheable reads." — produce a plan with WAL-tuned SQLite, Litestream backups, embedded read replicas, and Postgres graduation triggers (the skill's own Section 10 example, kept verbatim in Rules).

**Do not:** ship default pragmas without backup paths, or cluster writes unprompted (the under- and over-execution thresholds in Section 6 of Rules).

## Sources

- Engine rules distilled from: SQLite documentation (sqlite.org): WAL mode, query planner, ANALYZE/sqlite_stat1, PRAGMA optimize.

- Cloned verbatim from iging/sauron (MIT) — the entire Rules body above is the sauron skill text, unchanged, including its section headings, trigger matrices, validation gates, portability matrices, and anti-pattern ids.

## Changelog

- 1.3.0 (2026-12-18) — Engine-specific rules section added, distilled from official docs (see Sources).

- 1.2.0 (2026-12-17) — Language rule: all output in simple English only, brief but well explained; explain-bisaya is the only Bisaya exception. Work rules unchanged.

- 1.1.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.
