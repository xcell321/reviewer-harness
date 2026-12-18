# Execution workflow and output specification

Moved unchanged from SKILL.md; open only when its trigger in the core index applies.

## 3. Execution Workflow

### Step 1: Define Goal

- **Action:** Understand the business entity changing. Record the current schema state from `context/core-domains/database-schema.md` and the ORM.
- **Input:** User request; `context/core-domains/database-schema.md`.
- **Stop Condition:** If the change contradicts `context/core-domains/database-schema.md`, stop and surface the contradiction before proceeding.
- **Validation:** Clear statement of the entity, field, index, or relation changing.

### Step 2: Draft Schema

- **Action:** Update the ORM schema (for example, Prisma, Drizzle, or local-first Dexie schema) with the new fields, indices, and relations. Keep branded-ID and union-literal conventions per `context/core-domains/coding-standards.md`.
- **Input:** Current schema.
- **Stop Condition:** If the draft requires a decision not in the request (for example, nullability, relation style), stop and ask the user.
- **Validation:** Draft schema parses; references existing models correctly.

### Step 3: Safety Analysis

- **Action:** Analyze if the change is breaking. If dropping columns or making nullable columns required, propose a multi-phase zero-downtime plan. Verify whether new columns on populated tables require default values.
- **Input:** Draft schema; production state knowledge.
- **Stop Condition:** If a destructive or breaking operation is required, STOP and present the multi-phase plan for approval before any execution.
- **Validation:** Every breaking change has a written multi-phase plan; every new column on a populated table has a default or is nullable.

### Step 4: Generate Migration

- **Action:** Generate the SQL migration or ORM commands that implement the approved draft.
- **Input:** Approved schema draft.
- **Stop Condition:** If the generated migration includes a destructive command not in the approved plan, stop and re-present.
- **Validation:** Migration file generated; matches the approved schema diff.

### Step 5: Sync Types

- **Action:** Update dependent frontend TypeScript types or Zod schemas so the stack never drifts. Verify branded IDs and union literals carry through.
- **Input:** Migration; frontend types.
- **Stop Condition:** If a dependent type cannot be located, stop and ask rather than guess.
- **Validation:** Grep confirms no stale types reference the old schema shape.

## 4. Output Specification

The blueprint below is the approval-gate summary only. Once approved, output is code — the actual code/diff, never a description of it (see Output — code first).

```markdown
## Schema Changes

[Schema diff]

## Migration Commands

[Generated commands or ORM statements]

## Approval Status

- Destructive operations: [PENDING APPROVAL | APPROVED | NOT APPLICABLE]
- Multi-phase plan: [none | phases listed]
```

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

## 5. Validation Gate

Run before declaring completion:

- [ ] Schema diff presented and matches the approved draft.
- [ ] Destructive operations carried the explicit, highlighted approval gate.
- [ ] New columns on populated tables have defaults or are nullable.
- [ ] Migration commands generated; no unapproved destructive command included.
- [ ] Dependent frontend types and Zod schemas synced; zero stale references.
- [ ] `context/core-domains/database-schema.md` contracts respected (branded IDs, union literals).

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Adding a required column to a populated table without a default, or leaving frontend types desynced.
- **Over-execution threshold:** Running `prisma db push` (or equivalent) against a production database instead of generating a migration file.
- **Calibration default:** Default to multi-phase deployments for any breaking change.

## 7. Anti-Pattern Compliance

| Step                   | Prevents AP                 | Mechanism                                            |
| ---------------------- | --------------------------- | ---------------------------------------------------- |
| 3 (Safety analysis)    | AP-44 (unlocked filesystem) | Destructive ops paused for explicit approval.        |
| 3 (Safety analysis)    | AP-42 (no target state)     | Population + default-value check enforced.           |
| 4 (Generate migration) | AP-28 (no stop condition)   | Unapproved destructive commands halt the run.        |
| 5 (Sync types)         | AP-29 (no integration)      | Type sync is mandatory; stale references are a fail. |
| 2 (Draft schema)       | AP-41 (hallucinated API)    | Draft binds to ORM tooling actually in the project.  |
| All steps              | AP-26 (no scope boundary)   | Only schema-shape changes; business logic untouched. |

## 8. Versioning & Changelog

- **Version:** 2.0.0
- **Changelog:**
  - `2.0.0` (2026-08-08) - Elevated to Tier 5 per `references/anti-patterns.md`. Added Identity, 9-Dimension Intent, Trigger Matrix, per-step Action/Input/Stop/Validation, Validation Gate, AP compliance map, Versioning, Portability Matrix.

## 9. Portability Matrix

| Runtime              | Status   | Notes                                             |
| -------------------- | -------- | ------------------------------------------------- |
| Claude Code          | untested |                                                   |
| Cursor               | untested |                                                   |
| Copilot              | untested |                                                   |
| Windsurf             | untested |                                                   |
| Kiro                 | untested |                                                   |
| Cline                | verified | Executed in current workspace.                    |
| Raw API (no tooling) | untested | CLI command execution required; raw API unlikely. |

## 10. Examples

**Input:** "Add a bio column to the User table."

**Output:** Schema diff updates the ORM schema with `bio` nullable or defaulted; migration commands generated per 4; dependent TypeScript/Zod types synced; approval status NOT APPLICABLE (non-destructive). No `prisma db push` against production.

**Failure case:** The user says "just drop the old column and run it". Refuse: the destructive operation requires the explicit highlighted approval gate; run the safety analysis and present the multi-phase plan first (AP-44, AP-28).

