# Contributing to reviewer-harness

Thanks for your interest! reviewer-harness is a personal project that grew out of a real frustration — AI assistants breaking working code — and contributions that make the guardrails stronger are very welcome.

## Ways to contribute

- **Report a bug** — open a GitHub Issue with what you ran, what you expected, and what happened (include the CLI output).
- **Suggest a rule** — guardrail rules live in `harness.config.json`. If a rule saved your codebase, share it.
- **Add a skill, agent, or command** — see below; these are just markdown files.
- **Add a runtime adapter** — see below; this is the best way to grow the harness.
- **Improve the secret scanner** — new token patterns for `lib/validate.js` are high-value (include a test case: a fake token that should be caught, and a normal sentence that should not).

## Development setup

You only need **Node.js 18+**. There are **no dependencies** — nothing to install.

```bash
git clone https://github.com/xcell321/reviewer-harness.git
cd reviewer-harness
node bin/cli.js status
```

From a source checkout, `node bin/cli.js <command>` is the form used in this guide. If you also have the harness installed globally (`npm install -g reviewer-harness`), the same commands work under the short name — `reviewer status`, `reviewer check`, `reviewer skills ls` — since v1.22.0 (`reviewer-harness` still works too, and `check` / `cmd` / `ls` / `rm` are short forms of `validate` / `commands` / `list` / `remove`).

Try changes against a scratch project, never against a real one first:

```bash
mkdir /tmp/test-project
node bin/cli.js init --target /tmp/test-project
node bin/cli.js validate --target /tmp/test-project
node bin/cli.js sync --dry-run --target /tmp/test-project
node bin/cli.js sync --target /tmp/test-project
```

## Adding a runtime adapter

1. Create `lib/adapters/<runtime>.js` exporting two functions:
   - `targetFile()` — the instruction file path, relative to the project root
   - `renderInstructions(config)` — returns the file content as a string. Render, in order: the header, the `problem` section (if `config.problem` exists), the numbered `rules`, and any `config.skillSections`.
2. Register it in `lib/adapters/index.js` (one import + one entry in the `adapters` object).
3. Done — **do not modify `lib/sync.js`**. The sync engine loops over the registry (Open/Closed Principle): adapters are added, the engine is not edited.

## Adding a skill, agent, or command

Each is a single markdown file with frontmatter:

```markdown
---
name: my-thing
description: One line — when should the AI use this?
---

(the instructions / prompt body)
```

- Skills → `skills/<category>/<name>/SKILL.md` — one folder per skill, grouped under one of the 8 category folders (`ai-engineering`, `architecture`, `backend`, `database`, `frontend`, `quality`, `security`, `workflow`). The body starts with a `## Skill: <name>` heading.
- Agents → `agents/<name>.md`
- Commands → `commands/<name>.md` (the body is a prompt; `$ARGUMENTS` is replaced by the runtime)

No code changes needed — the CLI discovers files in these folders automatically.

**Skills must follow the house template.** Every bundled skill has the same sections, in order: Purpose, When to use, Rules, Validation gate, Examples, Sources, Changelog — and a `version` in its frontmatter. `node bin/cli.js validate` (or `reviewer check` on a global install) enforces the template for every bundled skill, and CI runs the same gate — a skill that skips a section fails the build. Distill rules from a real, reputable source and cite it in Sources; do not invent rules.

## Scale limit — instruction files grow linearly with skills

Claude Code, Gemini, OpenCode, and Cline load skills lazily: their instruction files carry a name-only index and each playbook lives in `.claude/skills/<name>/SKILL.md` (Claude), the shared `.agents/skills/<name>/SKILL.md` (Gemini/OpenCode), or `.cline/skills/<name>/SKILL.md` (Cline). Measured today (41 skills, js profile): **789,522 bytes** of skill source; `CLAUDE.md` is **2,525 bytes**, `GEMINI.md` is **2,519 bytes**, and `.clinerules` is **2,518 bytes** — down from **704,057 bytes** when Cline inlined every skill. The binding constraint is the AI runtime's context window, not disk.

**Target ceiling the project accepts: total generated output ≤ 10 MB, and no single instruction file larger than 1 MB** — at today's skill sizes, the 1 MB per-file ceiling binds first, at roughly 1.6× today's skills (≈ 67 skills). Two cheap wins already reduce the amplification: shared bundle directories are written once (Freebuff + Antigravity share `.agents/skills`), and each skill's content is built once per `sync` run instead of once per runtime (memoized in `lib/sync.js` — do not rebuild per-skill content in a loop over runtimes).

Beyond that ceiling, the fix is a re-architecture (summaries + lazy-loading skills on demand) — that is **out of scope** for this fix; nothing here shrinks the files, it only documents the limit and the ceiling. If you add a skill, remember: it grows every generated file, so keep skill bodies tight.

## Skill template and size budget

- Start from `templates/skill-template.md`. Required frontmatter: `name`, `description`, `version` (SemVer), `ownerAgent`. Required sections, in order: Purpose, When to use, Rules, Validation gate, Examples, Sources, Changelog. `reviewer validate` enforces this.
- **8 KB budget:** a skill's `SKILL.md` core stays at or under 8 KB. Move catalogs, recipes, and deep detail into `<skill>/references/*.md` and point to them from the core ("open this file when..."). References load only when needed.
- Distill rules from a real, reputable source and cite it in Sources; label anything uncovered as general practice. Never invent rules.
- Add 3 trigger prompts for a new skill in `evals/trigger-prompts.json`, and check the eval tasks in `evals/` still cover it.
- Release commits bump `package.json` version and the README badge together, and add a `CHANGELOG.md` entry.

## House rules

- **Zero dependencies.** The harness must run on a bare Node.js install. Pull requests that add a dependency will be declined — if Node's standard library can do it, use that.
- **ES modules** (`import`/`export`), matching the existing code.
- **Safety first:** anything that writes files must respect the existing guardrails — validate before writing, back up before overwriting, never write outside the target directory.
- Comments and documentation are in English — this repo is public and international.
- Keep it small. A harness people actually read beats a framework nobody finishes configuring.

## Pull request process

1. Fork the repo and create a branch for your change.
2. Test your change on a scratch project with the flow above (`init` → `validate` → `sync --dry-run` → `sync`).
3. Run the test suite — `npm test` — and make sure it is fully green, and run `node bin/cli.js validate` so the bundled-skill template gate passes.
4. Describe in the PR: what changed, why, and what you tested.
5. One focused change per PR is easier to review than five at once.

## Code of conduct

Be kind, be concrete, assume good faith. Technical disagreement is welcome; personal attacks are not.
