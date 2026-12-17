---
name: safe-editing
description: 'Surgical editing — the smallest possible diff, no collateral damage, always seasoned senior-developer quality and well structured.'
---

## Skill: safe-editing

### Purpose

Governs every edit to existing code: the smallest possible diff that solves the task, with no collateral damage. It prevents unrequested changes, unrelated reformatting, and hardcoded values from sneaking into a codebase one edit at a time.

### When to use

When to use: every change to existing code.

| Trigger | Example |
| --- | --- |
| Any change to existing code | "Rename `getUser` to `fetchUser`" |
| A fix or refactor inside a file that already exists | "Fix the off-by-one in the pager" |

Do NOT use when: the change needed is not yet known — `debug-first` owns reproducing and diagnosing the failure first; this skill governs the edit once the change is known.

### Rules

- Read the whole file (or the relevant part) before changing anything.
- Make the **smallest diff** that solves the task — never include changes that were not asked for.
- Do not reformat, reorder, or rename unrelated lines.
- Code as a seasoned senior developer with many years of experience shipping real products — websites and mobile apps deployed to production: clear names, small focused functions, no duplication, no clever hacks, edge cases handled, production-ready and maintainable — every change must be easy to understand at a glance.
- Keep the code well structured: separate concerns into files and modules with clear organization and placement. Never leave spaghetti code behind — if the change touches messy code, refactor that part (and only that part) so the result stays clean.
- Never hardcode: values that can change — URLs, endpoints, file paths, credentials, API keys, user-specific data, magic numbers — must come from config, environment variables, parameters, or named constants, never buried as literals in code. Secrets must never be hardcoded, ever.
- If another file truly must change too, say why before doing it.
- Afterwards, show the diff and describe in one sentence what changed.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] The whole file (or the relevant part) was read before editing
- [ ] The diff is the smallest that solves the task — nothing unasked-for is in it
- [ ] No unrelated lines were reformatted, reordered, or renamed
- [ ] No new hardcoded values (URLs, endpoints, paths, credentials, keys, magic numbers) — config, environment variables, parameters, or named constants instead
- [ ] If another file changed too, the reason was stated before changing it
- [ ] The diff is shown and the change described in one sentence

### Examples

**Do:** read the file, change only the lines the task needs, then show the diff with a one-sentence summary of what changed.

**Do not:** reformat the whole file, rename unrelated variables, and bury a new API URL as a literal — all while fixing one bug.

### Sources

- No external source is cited in this skill; the rules stand as written (general practice).

### Changelog

- 1.1.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

---

## Companion playbook: no-hallucination (always paired with safe-editing)

## Skill: no-hallucination

### Purpose

Make sure every library, function, and API actually exists before using it.
It prevents invented imports, guessed names or signatures, and substitutes for things that do not exist from entering code as if they were real.

### When to use

When to use: every time you write new code or reach for a library/API.

| Trigger | Example |
| --- | --- |
| Writing new code | "Add a feature that calls a new API" |
| Reaching for a library or API | "Import a package and use its functions" |

Do NOT use when: the work is reporting a finished change as done — `verify_before_done` owns the defined-and-called and remote-evidence check for that report. The edit itself is governed by `safe-editing`, and a failure that is not yet understood is reproduced first under `debug-first`.

### Rules

- Before importing, check `package.json` (or the lockfile) that the package is really there.
- Use only functions and APIs you have seen in the codebase or in the official docs.
- If you are unsure of a name or signature, look it up first — never guess.
- If something does not exist, say so immediately — never invent a substitute.
- After coding, verify: does it actually run, or does it only *look* right?
- **Check the claim against the code, not the docs (general practice).** A README, comment, or error message can lie or go stale — the implementation is the truth. If docs and code contradict, report the contradiction; never smooth it over by quoting the docs.
- **Check config is alive (general practice).** Every config value, env var, flag, and setting the code reads must actually exist and be used. A setting nothing reads is dead config — flag it, don't assume it works.
- **Record what you could not verify (general practice).** If a claim can't be checked (no access, no docs, no run), write it down as UNKNOWN with the reason. Never upgrade an unknown into a fact by rephrasing it.

### Output — code first

**Code first.** From the moment work starts, output is code, not text: show the actual code/diff for everything fixed or added — never a description of code instead of code. Text around code stays minimal — one line for what/why, the verification result — with no narration and no process talk. If nothing changed, show no code: summary lines only.

**Language — simple English only.** All output is in English — no Bisaya or any other language, even when the user writes in Bisaya. Keep it brief but well explained: short sentences, common words, one idea per line, so anyone can understand it even if their English is not strong. Explain a hard technical word in plain words the first time you use it. The only exception is the explain-bisaya skill, which stays in Bisaya.

### Validation gate

Before reporting the task done, check each line against the actual work:

- [ ] Before importing, the package was checked in `package.json` (or the lockfile)
- [ ] Every function and API used was seen in the codebase or in the official docs
- [ ] Any unsure name or signature was looked up first — never guessed
- [ ] Anything that does not exist was said so immediately — no invented substitute
- [ ] After coding, it was verified to actually run, not only to look right
- [ ] Claims were checked against the code, not the docs; dead config was flagged; anything that could not be verified was recorded as UNKNOWN with the reason

### Examples

*Examples:* README says `getUser()` returns a Promise — run it. If it returns the user directly, the README is wrong, not the code. `config.json` sets `maxRetries: 5` but nothing reads `maxRetries` — dead config, flag it.

### Sources

- No external source is cited in this skill; the rules stand as written (general practice).

### Changelog

- 1.1.0 (2026-12-16) — Code-first output rule: from the moment work starts, output is code — the actual code/diff for everything fixed or added, never a description of code — with minimal text around it, silent execution, and summary lines only when nothing changed. Work rules unchanged.

- 1.0.0 — 2026-11-13 — Template retrofit; rules unchanged.

Apply this playbook to the following: $ARGUMENTS
