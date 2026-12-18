import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadBundledSkills, skillBundleContent, skillCommandContent } from "../lib/skills.js";
import { bundledCommandContent, listBundledCommands } from "../lib/commands.js";

// Task 4 drift test: committed generated copies must match what
// `reviewer sync` would generate from skills/ (source of truth).
// Intentional transformations encoded here:
// - bundle SKILL.md = skillBundleContent (frontmatter name+description,
//   body, reference list) — NOT a byte copy of source SKILL.md.
// - command .md = skillCommandContent.
// - references/*.md = verbatim source reference content.
// - design-taste-frontend/library/* is source-only data (palettes/type
//   JSON + LICENSE); sync never copies it, so it is not expected in
//   generated folders. Documented in docs/dedupe-plan.md.
// - commands/explain.md + commands/review.md are hand-written command
//   sources copied to .claude/commands + .opencode/commands.
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BUNDLE_DIRS = [".agents/skills", ".claude/skills", ".cline/skills", ".github/skills", ".qoder/skills"];
const COMMAND_DIRS = [".claude/commands", ".opencode/commands"];
const norm = (s) => s.replace(/\r\n/g, "\n");

function walk(dir, base = dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else out.push(p.slice(base.length + 1).split("\\").join("/"));
  }
  return out;
}

test("generated skill copies match skills/ source (no drift, no extras)", () => {
  const skills = loadBundledSkills();
  const expected = new Map(); // rel path -> content
  for (const dir of BUNDLE_DIRS)
    for (const s of skills) {
      expected.set(`${dir}/${s.name}/SKILL.md`, skillBundleContent(s, skills));
      for (const r of s.references ?? [])
        expected.set(`${dir}/${s.name}/references/${r.name}`, r.content);
    }
  for (const dir of COMMAND_DIRS) {
    for (const s of skills)
      expected.set(`${dir}/${s.name}.md`, skillCommandContent(s, skills));
    for (const c of listBundledCommands())
      expected.set(`${dir}/${c.name}.md`, bundledCommandContent(c.name));
  }

  const problems = [];
  for (const [rel, content] of expected) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) problems.push(`missing: ${rel}`);
    else if (norm(readFileSync(abs, "utf8")) !== norm(content))
      problems.push(`drifted: ${rel}`);
  }
  for (const dir of [...BUNDLE_DIRS, ...COMMAND_DIRS])
    for (const rel of walk(join(ROOT, dir)))
      if (!expected.has(`${dir}/${rel}`)) problems.push(`extra: ${dir}/${rel}`);

  assert.deepEqual(problems, [], `generated copies drifted:\n${problems.join("\n")}`);
});
