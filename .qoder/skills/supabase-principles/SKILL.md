---
name: supabase-principles
description: 'Builds Supabase backends with Row Level Security, edge functions, and realtime channels done safely. Includes deep PostgreSQL query-planner optimization (postgres-query-planner-optimization merged in, 2026-11-13).'
---

# Supabase Principles

## Purpose

Builds Supabase backends with Row Level Security, edge functions, and realtime channels done safely: a backend with RLS on every table, scoped storage, and typed clients, plus the merged PostgreSQL query-planner optimization guidance. It prevents open-table breaches where anon keys read every row.

## When to use

| Trigger | Example |
| --- | --- |
| "Build our backend on Supabase" | Core trigger. |
| "Fix our Row Level Security policies" | Core trigger. |
| "/supabase-principles" | Slash command trigger. |
| Diagnosing slow PostgreSQL queries, eliminating sequential scans, or fixing planner row misestimates | Merged query-planner section trigger (see its Section 2 in Rules). |

Do NOT use when: the work is a MySQL schema — `mysql-principles` owns that; MongoDB collection modeling belongs to `mongodb-principles`; a Firebase backend belongs to `firebase-principles`; an embedded SQLite deployment belongs to `sqlite-principles`; executing schema migrations and table partitioning belongs to `database-migration`.

## Rules


Full detail moved verbatim to `references/blueprint-and-planner.md` — open it when the task needs it; core rules above always apply.

## Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Tenancy model recorded before policies.
- [ ] Every table carries tested RLS policies.
- [ ] Service role key absent from client code.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before wiring.
- [ ] Query plan confirms Index Scan or Index Only Scan on large tables.
- [ ] Predicates avoid wrapping indexed columns in unindexed functions.
- [ ] Composite indexes follow the equality-first, range-second ordering rule.
- [ ] Production indexes are created using CREATE INDEX CONCURRENTLY.
- [ ] Human approval recorded before production apply.

The last five items restate the merged query-planner section's own validation gate (its Section 5 in Rules).

## Examples

**Do:** "Our Supabase anon key reads other tenants rows. Fix the policies." — produce a blueprint with tenant JWT claims, per-table deny-by-default policies, and cross-tenant denial tests (the skill's own Section 10 example, kept verbatim in Rules). For the merged planner section: "Orders search scans 5M rows on every query." — produce a covering functional index built concurrently plus a SARGable range rewrite verified by Index Only Scan evidence.

**Do not:** create tables without RLS policies, or wire production projects and rotate live keys unprompted (the under- and over-execution thresholds in Section 6 of Rules).

## Sources

- Cloned verbatim from iging/sauron (MIT) — the entire Rules body above is the sauron skill text, unchanged, including its section headings, trigger matrices, validation gates, portability matrices, and anti-pattern ids.
- The skill itself names Supabase security practice in its normative base (see Section 0 in Rules); no separate distillation from Supabase documentation is claimed here.
- Merged 2026-11-13 from postgres-query-planner-optimization (iging/sauron, MIT) — the merged query-planner content in Rules, as recorded in the merged section header inside Rules and in the frontmatter description.

## Changelog

- 1.2.1 (2026-12-19) — Split: long detail moved verbatim to references/blueprint-and-planner.md; core SKILL.md slimmed, no rule changed.

- 1.2.0 (2026-12-17) — Language rule: all output in simple English only, brief but well explained; explain-bisaya is the only Bisaya exception. Work rules unchanged.

- 1.1.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

## Reference files (open only when needed)

This playbook keeps its detail in separate files. Open one only when the task needs it:

- `references/blueprint-and-planner.md`

Find them in a `references/` folder next to this skill: `.claude/skills/supabase-principles/`, `.agents/skills/supabase-principles/`, `.cline/skills/supabase-principles/`, or `skills/*/supabase-principles/`, whichever exists.

Apply this playbook to the following: $ARGUMENTS
