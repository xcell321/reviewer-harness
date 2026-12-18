import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PROFILES, profileSkills } from "../lib/profiles.js";
import { listBundledSkills } from "../lib/skills.js";
import { initFull } from "../lib/init.js";
import { writeSafe } from "../lib/write-safe.js";

const bundled = listBundledSkills();
const names = new Set(bundled.map((s) => s.name));

test("profiles only name bundled skills; full = all", () => {
  for (const [name, set] of Object.entries(PROFILES)) {
    if (set === null) continue;
    for (const s of set) assert.ok(names.has(s), `${name}: unknown skill ${s}`);
  }
  assert.equal(profileSkills("full", bundled).length, bundled.length);
  assert.ok(profileSkills("minimal", bundled).length < profileSkills("web", bundled).length);
  assert.throws(() => profileSkills("nope", bundled), /Unknown profile/);
});

test("init --profile minimal installs only the minimal set", () => {
  const dir = mkdtempSync(join(tmpdir(), "rh-profile-"));
  const r = initFull(dir, { profile: "minimal" });
  assert.equal(r.skills.installed, PROFILES.minimal.length);
  const config = JSON.parse(readFileSync(join(dir, "harness.config.json"), "utf8"));
  assert.deepEqual([...config.skills].sort(), [...PROFILES.minimal].sort());
});

test("evals: 6 tasks, scoring sheet, 3 trigger prompts per skill", () => {
  for (const t of ["add-endpoint", "fix-bug", "review-pr", "refactor-module", "slow-query", "ui-polish"])
    assert.ok(existsSync(new URL(`../evals/${t}.md`, import.meta.url)), t);
  const readme = readFileSync(new URL("../evals/README.md", import.meta.url), "utf8");
  assert.match(readme, /Scoring/);
  const prompts = JSON.parse(readFileSync(new URL("../evals/trigger-prompts.json", import.meta.url), "utf8"));
  // Convention per skill: [clear match, indirect match, near-miss that must NOT trigger].
  // Keys must be exactly the bundled skill names (all 41 exist in skills/, none missing).
  assert.deepEqual(Object.keys(prompts).sort(), [...names].sort());
  for (const [skill, list] of Object.entries(prompts)) {
    assert.equal(list.length, 3, skill);
    assert.equal(new Set(list).size, 3, skill);
  }
});

test("writeSafe does not rotate .bak when content is unchanged", () => {
  const dir = mkdtempSync(join(tmpdir(), "rh-bak-"));
  const file = join(dir, "x.md");
  writeFileSync(file, "same\n");
  writeFileSync(file + ".bak", "older\n");
  const r = writeSafe(file, "same\n");
  assert.equal(r.unchanged, true);
  assert.equal(readFileSync(file + ".bak", "utf8"), "older\n");
  assert.ok(!existsSync(file + ".bak.1"));
});
