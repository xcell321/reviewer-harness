import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { detectProject } from "../lib/detect.js";
import { renderInstructions, mergeRules } from "../lib/adapters/render.js";
import { SKILL_TRIGGERS, skillTrigger } from "../lib/triggers.js";
import { loadBundledSkills } from "../lib/skills.js";
import { profileSkills } from "../lib/profiles.js";

test("detect: commands, structure, protected paths from package.json project", () => {
  const dir = mkdtempSync(join(tmpdir(), "rh-instr-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({
    name: "demo", scripts: { test: "node --test", lint: "eslint .", dev: "next dev" },
    dependencies: { next: "1" },
  }));
  mkdirSync(join(dir, "src")); mkdirSync(join(dir, "tests"));
  writeFileSync(join(dir, ".env"), "SECRET=never-read");
  const d = detectProject(dir);
  assert.equal(d.commands.test, "npm test");
  assert.equal(d.commands.dev, "npm run dev");
  assert.deepEqual(d.structure, ["src", "tests"]);
  assert.deepEqual(d.protectedPaths, [".env"]);
  assert.equal(d.stack.framework, "Next.js");
});

test("mergeRules: rules 3+6 become one, no duplication", () => {
  const rules = mergeRules([
    "After coding, run the tests/lint before saying the task is done.",
    "Validate and report every change: run validation, report files.",
    "Other rule.",
  ]);
  assert.equal(rules.length, 2);
  assert.match(rules[0], /report every file changed/);
  const again = mergeRules(rules);
  assert.equal(again[0].match(/report every file/g).length, 1);
});

test("render: project facts, boundaries, name+trigger, <=3KB, no angle-name literal", () => {
  const skills = loadBundledSkills();
  const out = renderInstructions({
    name: "demo", problem: "x".repeat(300),
    rules: ["After coding, run the tests/lint before saying the task is done.",
            "Validate and report every change: x."],
    project: { stack: { language: "TypeScript", framework: "Next.js", packageManager: "npm" },
      commands: { test: "npm test", dev: "npm run dev" },
      structure: ["src", "tests"], protectedPaths: [".env"] },
    skillIndex: skills.map((s) => ({ name: s.name, trigger: skillTrigger(s) })),
  }, { numbered: true, lazySkills: true, skillDir: ".claude/skills" });
  assert.ok(Buffer.byteLength(out) <= 3072, `${Buffer.byteLength(out)} bytes`);
  assert.match(out, /Commands: test `npm test`/);
  assert.match(out, /Structure: src\/ \(source\) · tests\/ \(test suite\)/); assert.match(out,/Startup: read only/); assert.match(out,/Conventions:/); assert.match(out,/single-test/); assert.doesNotMatch(out,/The problem this solves/);
  assert.match(out, /Boundaries: protected.*\.env/);
  assert.match(out, /- debug-first: when fixing a specific bug\/error/);
  assert.match(out, /\*\.pem, \*\.key, \.npmrc/);
  assert.ok(!out.includes("<name>"), "angle-bracket placeholder must not render invisible");
  assert.match(out, /SKILL-NAME\/SKILL\.md/);
});

test("profile-filtered list: minimal lists only its 4 skills", () => {
  const minimal = profileSkills("minimal", loadBundledSkills());
  assert.equal(minimal.length, 4);
  const out = renderInstructions({
    name: "demo", rules: ["R."], project: {},
    skillIndex: minimal.map((s) => ({ name: s.name, trigger: skillTrigger(s) })),
  }, { numbered: true, lazySkills: true, skillDir: ".claude/skills" });
  assert.match(out, /- debug-first: when fixing a specific bug\/error/);
  assert.match(out, /\*\.pem, \*\.key, \.npmrc/);
  assert.ok(!out.includes("motion-design"));
});

test("every bundled skill has a short trigger", () => {
  for (const s of loadBundledSkills()) {
    assert.ok(SKILL_TRIGGERS[s.name], `missing trigger: ${s.name}`);
    assert.ok(SKILL_TRIGGERS[s.name].length <= 48);
  }
});

test("js profile is JS/npm-relevant only, no flutter/php/motion", () => {
  const js = profileSkills("js", loadBundledSkills()).map(s=>s.name);
  assert.ok(js.includes("nodejs-quality") && js.includes("debug-first"));
  for (const n of ["flutter-principles","php-principles","motion-design","clone","elasticsearch-patterns"]) assert.ok(!js.includes(n), n);
});

test("detect: test.pem + .npmrc flagged protected (names only, never read)", () => {
  const dir = mkdtempSync(join(tmpdir(), "rh-prot-"));
  writeFileSync(join(dir, "test.pem"), "x"); writeFileSync(join(dir, ".npmrc"), "x");
  writeFileSync(join(dir, "id.key"), "x");
  assert.deepEqual(detectProject(dir).protectedPaths, [".npmrc", "id.key", "test.pem"]);
});
