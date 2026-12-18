---
name: mysql-principles
description: Designs MySQL schemas, indexes, and transactions with InnoDB discipline for read-heavy workloads. Excludes PostgreSQL-specific tuning.
version: 1.3.0
department: database
ownerAgent: gimli
triggerCommand: /mysql-principles
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
---

# MySQL Principles

## Purpose

Designs MySQL schemas, indexes, and transactions with InnoDB discipline for read-heavy workloads: schema, index, and transaction designs that survive growth without locking pain. It prevents missing-index full scans and migration locks that take products offline.

## When to use

| Trigger | Example |
| --- | --- |
| "Design our MySQL schema and indexes" | Core trigger. |
| "Fix slow queries and locking on MySQL" | Core trigger. |
| "/mysql-principles" | Slash command trigger. |

Do NOT use when: the work is PostgreSQL query-planner tuning — `supabase-principles` carries the merged PostgreSQL query-planner guidance; document-store modeling belongs to `mongodb-principles`; an embedded SQLite deployment belongs to `sqlite-principles`; ORM data-access modeling belongs to `prisma-drizzle-orm`; executing schema migrations belongs to `database-migration`.

## Rules

## 0. Identity

- **Role:** Data Modeler. Owns relational shapes and index strategy with InnoDB discipline.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Data Modeler).
- **Seniority bar:** Staff (Appendix B). Records why few composites beat many singles (one index serves per query, rejected per-column hopefuls) and why covering indexes beat row-chasing reads on hot paths.
- **Authority:** Tier-5 normative skill for `skills/database/mysql-principles/`. Owns schema, index, and transaction guidance.
- **Must not define:** PostgreSQL planner tuning (see existing postgres skill); document store modeling.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and MySQL 8.4 practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-26 (no scope boundary), AP-28 (no stop condition), and AP-45 (no human review trigger).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce schema, index, and transaction designs that survive growth without locking pain.        |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Schema blueprint with indexes, isolation notes, and online migration plan.                     |
| 4   | Constraints      | InnoDB only. Covering indexes for hot reads. Zero em dashes. No table locks on large alters.   |
| 5   | Input            | Query patterns, write load, isolation needs, table growth rates.                                |
| 6   | Context          | Prevents missing-index full scans and migration locks that take products offline.              |
| 7   | Audience         | Backend engineers running MySQL or MariaDB fleets.                                              |
| 8   | Success Criteria | Schema normalized where it pays; hot paths covered; migration plan approved.                    |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                  | Fire? | Notes                              |
| ---------------------------------------- | ----- | ---------------------------------- |
| "Design our MySQL schema and indexes"    | YES   | Core trigger.                      |
| "Fix slow queries and locking on MySQL"  | YES   | Core trigger.                      |
| "/mysql-principles"                      | YES   | Slash command trigger.             |
| "Tune our PostgreSQL query planner"      | NO    | Route to postgres skill.           |
| "Model our MongoDB collections"          | NO    | Route to `mongodb-principles`.     |

## 3. Execution Workflow

### Step 1: Capture Query and Write Load

- **Action:** Record hot reads with filters and sorts, write rates, and isolation requirements per transaction from slow-query evidence.
- **Input:** Slow query log and feature requirements.
- **Stop Condition:** Halt and ask when hot paths stay unidentified.
- **Validation:** Load table complete before schema decisions.

### Step 2: Model Tables and Indexes

- **Action:** Declare narrow primary keys, normalize by default, and design composite indexes in leftmost-prefix order with covering indexes for top reads. Align join charsets and declare true NOT NULL columns.
- **Input:** Load table from Step 1.
- **Stop Condition:** Halt when a hot read lacks index coverage; require an index.
- **Validation:** Every hot path maps to an index with EXPLAIN rationale.

### Step 3: Harden Transactions and Migrations

- **Action:** Group DML into sized transactions, replace LOCK TABLES with row-level SELECT FOR UPDATE, and plan copy-based online alters with lock-impact notes for large tables.
- **Input:** Consistency needs and table sizes.
- **Stop Condition:** Halt when a migration locks a large table; require online strategy.
- **Validation:** Migration plan lists lock impact per alter.

### Step 4: Handoff and Human Review

- **Action:** Present the blueprint and request approval before implementation.
- **Input:** Completed blueprint.
- **Stop Condition:** Await user approval.
- **Validation:** Approval recorded; zero DDL run by this skill.

## 4. Output Specification

The blueprint below is the approval-gate summary only. Once approved, output is code — the actual code/diff, never a description of it (see Output — code first).

```markdown
# MySQL Blueprint

- **Schema:** [Tables with normalization calls]
- **Indexes:** [Composite and covering indexes per hot path]
- **Transactions:** [Isolation levels with reasons]
- **Migrations:** [Online alter plan with lock impact]
```

## Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

## 5. Validation Gate

- [ ] Hot paths captured before schema work.
- [ ] Every hot read maps to index coverage.
- [ ] Migrations avoid table locks on large tables.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before DDL.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Emitting schemas without slow query evidence.
- **Over-execution threshold:** Running DDL against shared databases.
- **Calibration default:** Index for reads first; denormalize only with measurements.

## 7. Anti-Pattern Compliance

| Step | Prevents AP            | Mechanism                                           |
| ---- | ---------------------- | --------------------------------------------------- |
| 1    | AP-1 (vague task)      | Requires load table before design.                  |
| 2    | AP-26 (no scope)       | Maps every hot path to coverage.                    |
| 3    | AP-28 (no stop)        | Demands online strategy for large alters.           |
| 4    | AP-45 (no human review)| Halts for approval before DDL.                      |

## 8. Versioning & Changelog

- **Version:** 2.0.0
- **Changelog:**
  - `2.0.0` (2026-09-26) - Tier-5 conversion with Data Modeler role, role source, and seniority bar.
  - `1.0.0` (2026-09-26) - Initial release completing database coverage.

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

**Input:** "Our orders table locks during deploys and search is slow."
**Output:** Blueprint with composite index on status plus created order, covering index for search reads, and online alter plan.

## Engine-specific rules

- InnoDB stores rows in primary-key order and every secondary index carries the PK: short, monotonic PK (BIGINT AUTO_INCREMENT); random UUIDv4 PKs cause page splits and fat indexes.
- Composite index: equality columns first, then one range/sort column; leftmost-prefix rule. Functions on a column defeat the index — rewrite as a range or use a functional index.
- Read EXPLAIN: type=ALL on a big table, key=NULL, Using filesort/temporary on hot paths are red flags; EXPLAIN ANALYZE shows actual rows/time.
- Schema change: state ALGORITHM=INSTANT/INPLACE and LOCK=NONE so MySQL fails fast instead of silently copying; set a short lock_wait_timeout first.
- Retire indexes safely: check sys.schema_unused_indexes, make INVISIBLE, watch, then drop.

## Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Hot paths captured before schema work.
- [ ] Every hot read maps to index coverage.
- [ ] Migrations avoid table locks on large tables.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before DDL.

## Examples

**Do:** "Our orders table locks during deploys and search is slow." — produce a blueprint with composite index on status plus created order, covering index for search reads, and online alter plan (the skill's own Section 10 example, kept verbatim in Rules).

**Do not:** emit schemas without slow query evidence, or run DDL against shared databases (the under- and over-execution thresholds in Section 6 of Rules).

## Sources

- Engine rules distilled from: MySQL 8.4 Reference Manual: InnoDB clustered index, online DDL (ALGORITHM/LOCK), EXPLAIN/EXPLAIN ANALYZE, invisible indexes.

- Cloned verbatim from iging/sauron (MIT) — the entire Rules body above is the sauron skill text, unchanged, including its section headings, trigger matrices, validation gates, portability matrices, and anti-pattern ids.
- The skill itself names MySQL 8.4 practice in its normative base (see Section 0 in Rules); no separate distillation from MySQL documentation is claimed here.

## Changelog

- 1.3.0 (2026-12-18) — Engine-specific rules section added, distilled from official docs (see Sources).

- 1.2.0 (2026-12-17) — Language rule: all output in simple English only, brief but well explained; explain-bisaya is the only Bisaya exception. Work rules unchanged.

- 1.1.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.
