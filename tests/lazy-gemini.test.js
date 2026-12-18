// tests/lazy-gemini.test.js — feat/lazy-gemini.
// GEMINI.md becomes a name-only index (< 10 KB); full skill bodies
// live in the shared .agents/skills bundle and load on demand.
// Disabling gemini must not delete the shared bundle while another
// runtime (freebuff/antigravity/opencode) still uses it.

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
function tempDir() { const d = mkdtempSync(join(tmpdir(), "lazy-gemini-")); madeDirs.push(d); return d; }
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
function setRuntimes(dir, runtimes) {
  const p = join(dir, "harness.config.json");
  const config = JSON.parse(readFileSync(p, "utf8"));
  config.runtimes = runtimes;
  writeFileSync(p, JSON.stringify(config, null, 2) + "\n");
}

test("fresh init: GEMINI.md < 10 KB name-only index, skills in .agents/skills", () => {
  const dir = tempDir();
  initFull(dir);
  const gemini = readFileSync(join(dir, "GEMINI.md"), "utf8");
  assert.ok(Buffer.byteLength(gemini) < 10240,
    `GEMINI.md is ${Buffer.byteLength(gemini)} bytes, must be < 10240`);
  assert.doesNotMatch(gemini, /The problem this solves/);
  assert.match(gemini, /## Rules/);
  assert.match(gemini, /\.agents\/skills\/SKILL-NAME\/SKILL\.md/);
  assert.equal(gemini.includes("Apply this playbook"), false, "no skill body inlined");

  const config = JSON.parse(readFileSync(join(dir, "harness.config.json"), "utf8"));
  assert.ok(config.skills.length >= 40);
  for (const name of config.skills) {
    assert.match(gemini, new RegExp(`^- ${name}: .+$`, "m"), `index line for ${name}`);
    const skillFile = join(dir, ".agents", "skills", name, "SKILL.md");
    assert.equal(existsSync(skillFile), true, `${skillFile} exists`);
    const { data, body } = parseFrontmatter(readFileSync(skillFile, "utf8"));
    assert.equal(data.name, name);
    assert.ok(data.description?.length > 0);
    assert.ok(body.length > 100);
  }
  const safe = readFileSync(join(dir, ".agents", "skills", "safe-editing", "SKILL.md"), "utf8");
  assert.match(safe, /Companion playbook: no-hallucination/);
  // Other tools unchanged: claude/opencode/cline lazy.
  assert.ok(Buffer.byteLength(readFileSync(join(dir, "CLAUDE.md"), "utf8")) < 10240);
  assert.ok(Buffer.byteLength(readFileSync(join(dir, ".opencode", "instructions.md"), "utf8")) < 10240);
  assert.ok(Buffer.byteLength(readFileSync(join(dir, ".clinerules"), "utf8")) < 10240,
    ".clinerules lazy index");
});

test("disable gemini: shared .agents/skills survives for freebuff/antigravity/opencode", () => {
  const dir = tempDir();
  initFull(dir);
  const skillFile = join(dir, ".agents", "skills", "refactor", "SKILL.md");
  const before = readFileSync(skillFile, "utf8");
  setRuntimes(dir, ["freebuff", "antigravity", "opencode"]);
  sync({ targetDir: dir });
  assert.equal(existsSync(join(dir, "GEMINI.md")), false, "GEMINI.md orphan-cleaned");
  assert.equal(readFileSync(skillFile, "utf8"), before, "shared bundle intact");
  // Disable the rest: bundle cleaned.
  setRuntimes(dir, ["claude"]);
  sync({ targetDir: dir });
  assert.equal(existsSync(skillFile), false, "bundle cleaned when no user remains");
});

test("upgrade from checked-in v1.25.0 fixture: shrinks, no junk .pre-harness", () => {
  const dir = tempDir();
  cpSync(join(repoRoot, "tests", "fixtures", "v1.25.0-install"), dir, { recursive: true });
  const before = readFileSync(join(dir, "GEMINI.md"), "utf8");
  assert.ok(before.length > 10000, "fixture GEMINI.md is the old inlined form");
  sync({ targetDir: dir });
  const gemini = readFileSync(join(dir, "GEMINI.md"), "utf8");
  assert.ok(Buffer.byteLength(gemini) < 10240, "upgraded GEMINI.md < 10 KB");
  assert.match(gemini, /^- refactor: when reorganizing code$/m);
  assert.equal(existsSync(join(dir, ".agents", "skills", "refactor", "SKILL.md")), true);
  const junk = walk(dir).filter((p) => p.includes(".pre-harness"));
  assert.deepEqual(junk, [], `no .pre-harness junk: ${junk.join(", ")}`);
});

test("user's own .agents/skills/refactor/SKILL.md before init is never lost", () => {
  const dir = tempDir();
  const own = join(dir, ".agents", "skills", "refactor", "SKILL.md");
  mkdirSync(dirname(own), { recursive: true });
  writeFileSync(own, "# My own refactor skill\n");
  initFull(dir);
  assert.match(readFileSync(own, "utf8"), /name: refactor/);
  assert.equal(readFileSync(own + ".pre-harness", "utf8"), "# My own refactor skill\n");
  removeRefactor(dir);
  assert.equal(readFileSync(own, "utf8"), "# My own refactor skill\n", "restored on remove");
});

test("user edits .agents/skills/refactor/SKILL.md, remove with no sync: edit survives", () => {
  const dir = tempDir();
  initFull(dir);
  const own = join(dir, ".agents", "skills", "refactor", "SKILL.md");
  appendFileSync(own, "\nMY OWN LINE\n");
  removeRefactor(dir);
  assert.equal(existsSync(own), true);
  assert.match(readFileSync(own, "utf8"), /MY OWN LINE/);
});

test("user overwrites .agents/skills/refactor/SKILL.md after init: never lost", () => {
  const dir = tempDir();
  initFull(dir);
  const own = join(dir, ".agents", "skills", "refactor", "SKILL.md");
  writeFileSync(own, "# Mine after init\n");
  sync({ targetDir: dir });
  assert.equal(readFileSync(own + ".pre-harness", "utf8"), "# Mine after init\n");
  removeRefactor(dir);
  assert.equal(readFileSync(own, "utf8"), "# Mine after init\n");
});

test("hand-written GEMINI.md before init is preserved and restored on disable", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "GEMINI.md"), "# My own gemini notes\n");
  initFull(dir);
  assert.match(readFileSync(join(dir, "GEMINI.md"), "utf8"), /harness instructions/);
  assert.equal(readFileSync(join(dir, "GEMINI.md.pre-harness"), "utf8"), "# My own gemini notes\n");
  setRuntimes(dir, ["claude"]);
  sync({ targetDir: dir });
  assert.equal(readFileSync(join(dir, "GEMINI.md"), "utf8"), "# My own gemini notes\n");
});

test("user edits GEMINI.md after init: edit survives sync and disable", () => {
  const dir = tempDir();
  initFull(dir);
  appendFileSync(join(dir, "GEMINI.md"), "\nMY OWN LINE\n");
  sync({ targetDir: dir });
  assert.match(readFileSync(join(dir, "GEMINI.md.pre-harness"), "utf8"), /MY OWN LINE/);
  setRuntimes(dir, ["claude"]);
  sync({ targetDir: dir });
  assert.match(readFileSync(join(dir, "GEMINI.md"), "utf8"), /MY OWN LINE/);
});
