// tests/lazy-skills.test.js — feat/lazy-skills (Claude Code only).
// CLAUDE.md becomes a name-only index (< 10 KB); full skill bodies
// live in .claude/skills/SKILL-NAME/SKILL.md and load on demand.
// Other runtimes keep inlining skill bodies, byte-identical.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync,
  existsSync, appendFileSync, cpSync, readdirSync, statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { sync } from "../lib/sync.js";
import { initFull } from "../lib/init.js";
import { parseFrontmatter } from "../lib/frontmatter.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const madeDirs = [];
after(() => { for (const d of madeDirs) rmSync(d, { recursive: true, force: true }); });
function tempDir() { const d = mkdtempSync(join(tmpdir(), "lazy-")); madeDirs.push(d); return d; }
function removeRefactor(dir) {
  execFileSync(process.execPath, [join(repoRoot, "bin", "cli.js"), "skills", "remove", "refactor"],
    { cwd: dir, encoding: "utf8" });
}
function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

test("fresh init: CLAUDE.md < 10 KB name-only index, skills in .claude/skills", () => {
  const dir = tempDir();
  initFull(dir);
  const claude = readFileSync(join(dir, "CLAUDE.md"), "utf8");
  assert.ok(Buffer.byteLength(claude) < 10240,
    `CLAUDE.md is ${Buffer.byteLength(claude)} bytes, must be < 10240`);
  assert.doesNotMatch(claude, /The problem this solves/);
  assert.match(claude, /## Rules/);
  // No skill body text inlined.
  assert.equal(claude.includes("Apply this playbook"), false);

  const config = JSON.parse(readFileSync(join(dir, "harness.config.json"), "utf8"));
  assert.ok(config.skills.length >= 40, "full init enables the bundled skills");
  for (const name of config.skills) {
    assert.match(claude, new RegExp(`^- ${name}: .+$`, "m"), `index line for ${name}`);
    const skillFile = join(dir, ".claude", "skills", name, "SKILL.md");
    assert.equal(existsSync(skillFile), true, `${skillFile} exists`);
    const { data, body } = parseFrontmatter(readFileSync(skillFile, "utf8"));
    assert.equal(data.name, name, `frontmatter name for ${name}`);
    assert.ok(data.description?.length > 0, `frontmatter description for ${name}`);
    assert.ok(body.length > 100, `full body for ${name}`);
    // Slash commands are kept.
    assert.equal(existsSync(join(dir, ".claude", "commands", `${name}.md`)), true,
      `.claude/commands/${name}.md kept`);
  }
  // Companion stays embedded in SKILL.md.
  const dbg = readFileSync(join(dir, ".claude", "skills", "debug-first", "SKILL.md"), "utf8");
  assert.doesNotMatch(dbg, /Companion playbook/);
  // Gemini and Cline are lazy too now.
  const gemini = readFileSync(join(dir, "GEMINI.md"), "utf8");
  assert.ok(Buffer.byteLength(gemini) < 10240, "GEMINI.md lazy index");
  assert.ok(Buffer.byteLength(readFileSync(join(dir, ".clinerules"), "utf8")) < 10240,
    ".clinerules lazy index");
});

test("upgrade from checked-in v1.24.1 fixture: shrinks, no junk .pre-harness", () => {
  const dir = tempDir();
  cpSync(join(repoRoot, "tests", "fixtures", "v1.24.1-install"), dir, { recursive: true });
  const before = readFileSync(join(dir, "CLAUDE.md"), "utf8");
  assert.ok(before.includes("Apply this playbook") || before.length > 20000,
    "fixture CLAUDE.md is the old inlined form");
  sync({ targetDir: dir });
  const claude = readFileSync(join(dir, "CLAUDE.md"), "utf8");
  assert.ok(Buffer.byteLength(claude) < 10240, "upgraded CLAUDE.md < 10 KB");
  assert.match(claude, /^- refactor: when reorganizing, behavior same$/m);
  assert.equal(existsSync(join(dir, ".claude", "skills", "refactor", "SKILL.md")), true);
  const junk = walk(dir).filter((p) => p.includes(".pre-harness"));
  assert.deepEqual(junk, [], `no .pre-harness junk: ${junk.join(", ")}`);
});

test("skills remove: gone from CLAUDE.md index and .claude/skills", () => {
  const dir = tempDir();
  initFull(dir);
  removeRefactor(dir);
  const claude = readFileSync(join(dir, "CLAUDE.md"), "utf8");
  assert.doesNotMatch(claude, /^- refactor: when reorganizing, behavior same$/m);
  assert.equal(existsSync(join(dir, ".claude", "skills", "refactor", "SKILL.md")), false);
  assert.equal(existsSync(join(dir, ".claude", "skills", "debug-first", "SKILL.md")), true,
    "other skills untouched");
});

test("user's own .claude/skills/refactor/SKILL.md before init is never lost", () => {
  const dir = tempDir();
  const own = join(dir, ".claude", "skills", "refactor", "SKILL.md");
  mkdirSync(dirname(own), { recursive: true });
  writeFileSync(own, "# My own refactor skill\n");
  initFull(dir);
  assert.match(readFileSync(own, "utf8"), /name: refactor/, "harness version live");
  assert.equal(readFileSync(own + ".pre-harness", "utf8"), "# My own refactor skill\n");
  removeRefactor(dir);
  assert.equal(readFileSync(own, "utf8"), "# My own refactor skill\n", "restored on remove");
});

test("user edits .claude/skills/refactor/SKILL.md, remove with no sync: edit survives", () => {
  const dir = tempDir();
  initFull(dir);
  const own = join(dir, ".claude", "skills", "refactor", "SKILL.md");
  appendFileSync(own, "\nMY OWN LINE\n");
  removeRefactor(dir);
  assert.equal(existsSync(own), true);
  assert.match(readFileSync(own, "utf8"), /MY OWN LINE/);
});

test("user overwrites .claude/skills/refactor/SKILL.md after init: never lost", () => {
  const dir = tempDir();
  initFull(dir);
  const own = join(dir, ".claude", "skills", "refactor", "SKILL.md");
  writeFileSync(own, "# Mine after init\n");
  sync({ targetDir: dir });
  assert.equal(readFileSync(own + ".pre-harness", "utf8"), "# Mine after init\n");
  removeRefactor(dir);
  assert.equal(readFileSync(own, "utf8"), "# Mine after init\n");
});
