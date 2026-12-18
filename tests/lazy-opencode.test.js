// tests/lazy-opencode.test.js — feat/lazy-opencode.
// Lean .opencode/instructions.md + shared .agents/skills bundle +
// opencode.json created only when absent; AGENTS.md never touched.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync,
  existsSync, appendFileSync, cpSync, readdirSync, statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sync, OPENCODE_JSON } from "../lib/sync.js";
import { initFull } from "../lib/init.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const madeDirs = [];
after(() => { for (const d of madeDirs) rmSync(d, { recursive: true, force: true }); });
function tempDir() { const d = mkdtempSync(join(tmpdir(), "lazy-oc-")); madeDirs.push(d); return d; }
function setRuntimes(dir, runtimes) {
  const p = join(dir, "harness.config.json");
  const c = JSON.parse(readFileSync(p, "utf8"));
  c.runtimes = runtimes;
  writeFileSync(p, JSON.stringify(c, null, 2) + "\n");
}
function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

test("fresh init: instructions < 10 KB name-only, skills in .agents/skills, opencode.json created", () => {
  const dir = tempDir();
  initFull(dir);
  const ins = readFileSync(join(dir, ".opencode", "instructions.md"), "utf8");
  assert.ok(Buffer.byteLength(ins) < 10240, `instructions ${Buffer.byteLength(ins)} bytes`);
  assert.match(ins, /## Rules/);
  assert.match(ins, /^- refactor: when reorganizing, behavior same$/m);
  assert.equal(ins.includes("Apply this playbook"), false);
  assert.equal(existsSync(join(dir, ".agents", "skills", "refactor", "SKILL.md")), true);
  assert.equal(existsSync(join(dir, ".agents", "skills", "verify_before_done", "SKILL.md")), true);
  assert.equal(readFileSync(join(dir, "opencode.json"), "utf8"), OPENCODE_JSON);
  // Claude/Gemini both lazy now.
  assert.ok(Buffer.byteLength(readFileSync(join(dir, "CLAUDE.md"), "utf8")) < 10240);
  assert.ok(Buffer.byteLength(readFileSync(join(dir, "GEMINI.md"), "utf8")) < 10240);
});

test("shared bundle deduped: opencode + freebuff write .agents/skills once", () => {
  const dir = tempDir();
  initFull(dir);
  setRuntimes(dir, ["opencode", "freebuff"]);
  const plan = sync({ targetDir: dir });
  const bundles = plan.filter((e) => e.bundleDir === ".agents/skills");
  assert.equal(bundles.length, 2);
  assert.equal(bundles.filter((e) => e.deduped).length, 1);
});

test("own opencode.json untouched, exact line printed in plan", () => {
  const dir = tempDir();
  initFull(dir);
  rmSync(join(dir, "opencode.json"));
  const own = '{\n  "theme": "mine"\n}\n';
  writeFileSync(join(dir, "opencode.json"), own);
  const plan = sync({ targetDir: dir });
  assert.equal(readFileSync(join(dir, "opencode.json"), "utf8"), own);
  assert.ok(plan.some((e) => e.skipped?.includes(
    '"instructions": [".opencode/instructions.md"]')), "exact line reported");
});

test("own opencode.jsonc: no opencode.json created, jsonc untouched", () => {
  const dir = tempDir();
  initFull(dir);
  rmSync(join(dir, "opencode.json"));
  writeFileSync(join(dir, "opencode.jsonc"), '{ // mine\n}\n');
  sync({ targetDir: dir });
  assert.equal(existsSync(join(dir, "opencode.json")), false);
  assert.equal(readFileSync(join(dir, "opencode.jsonc"), "utf8"), '{ // mine\n}\n');
});

test("own AGENTS.md byte-identical after init, sync, and disable", () => {
  const dir = tempDir();
  const own = "# My agents\nDo not touch.\n";
  writeFileSync(join(dir, "AGENTS.md"), own);
  initFull(dir);
  assert.equal(readFileSync(join(dir, "AGENTS.md"), "utf8"), own);
  sync({ targetDir: dir });
  assert.equal(readFileSync(join(dir, "AGENTS.md"), "utf8"), own);
  setRuntimes(dir, ["claude"]);
  sync({ targetDir: dir });
  assert.equal(readFileSync(join(dir, "AGENTS.md"), "utf8"), own);
});

test("disable opencode: created opencode.json deleted only if byte-identical", () => {
  const dir = tempDir();
  initFull(dir);
  setRuntimes(dir, ["claude"]);
  sync({ targetDir: dir });
  assert.equal(existsSync(join(dir, "opencode.json")), false, "untouched created file deleted");
  assert.equal(existsSync(join(dir, ".opencode", "instructions.md")), false);

  const dir2 = tempDir();
  initFull(dir2);
  appendFileSync(join(dir2, "opencode.json"), "\n");
  setRuntimes(dir2, ["claude"]);
  sync({ targetDir: dir2 });
  assert.equal(existsSync(join(dir2, "opencode.json")), true, "edited file kept");
});

test("own opencode.json identical to harness template: kept on disable (never created by us)", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "opencode.json"), OPENCODE_JSON);
  initFull(dir);
  setRuntimes(dir, ["claude"]);
  sync({ targetDir: dir });
  assert.equal(readFileSync(join(dir, "opencode.json"), "utf8"), OPENCODE_JSON);
});

test("upgrade from checked-in v1.25.0 fixture: lean, json created, no junk", () => {
  const dir = tempDir();
  cpSync(join(repoRoot, "tests", "fixtures", "v1.25.0-install"), dir, { recursive: true });
  assert.ok(readFileSync(join(dir, ".opencode", "instructions.md"), "utf8").length > 10000,
    "fixture instructions are the old inlined form");
  assert.equal(existsSync(join(dir, "opencode.json")), false);
  sync({ targetDir: dir });
  const ins = readFileSync(join(dir, ".opencode", "instructions.md"), "utf8");
  assert.ok(Buffer.byteLength(ins) < 10240);
  assert.match(ins, /^- refactor: when reorganizing, behavior same$/m);
  assert.equal(readFileSync(join(dir, "opencode.json"), "utf8"), OPENCODE_JSON);
  assert.deepEqual(walk(dir).filter((p) => p.includes(".pre-harness")), []);
});

test("user edits .agents/skills/refactor/SKILL.md then sync: edit preserved", () => {
  const dir = tempDir();
  initFull(dir);
  const own = join(dir, ".agents", "skills", "refactor", "SKILL.md");
  appendFileSync(own, "\nMY OWN LINE\n");
  sync({ targetDir: dir });
  assert.match(readFileSync(own + ".pre-harness", "utf8"), /MY OWN LINE/);
});
