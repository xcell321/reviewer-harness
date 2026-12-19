import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { detectProject } from "../lib/detect.js";
import { renderInstructions, mergeRules, INSTRUCTION_BUDGET } from "../lib/adapters/render.js";
import { loadConfig } from "../lib/config.js";
import { prepareRenderConfig } from "../lib/sync.js";
import { initFull } from "../lib/init.js";
import { instructionBudgetWarning, validateConfig } from "../lib/validate.js";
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

test("render: Commands line claim matches what package.json check actually runs", () => {
  const out = renderInstructions({
    name: "demo", rules: ["R."],
    project: { commands: { test: "npm test", check: "npm run check" } },
    skillIndex: [],
  }, { numbered: true, lazySkills: true, skillDir: ".claude/skills" });
  assert.match(out, /Commands: test `npm test` · check `npm run check`/);
  // The contract: the phrase "tests + validate gate" may appear only
  // when scripts.check really invokes the test runner AND validate.
  // Judged from package.json scripts, not from grepping the check
  // script's source for words.
  const claimOk = (text, check) =>
    !text.includes("tests + validate gate") ||
    ((/run-tests\.mjs|npm test/.test(check ?? "")) && /validate/.test(check ?? ""));
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(claimOk(out, pkg.scripts?.check), true,
    `rendered claim vs real scripts.check: ${pkg.scripts?.check}`);
  // Branch 1: claim present, check runs neither -> not allowed.
  assert.equal(claimOk("check (tests + validate gate)", "node scripts/check-syntax.mjs"), false);
  // Branch 1b: check runs tests but not validate -> still not allowed.
  assert.equal(claimOk("check (tests + validate gate)", "npm test"), false);
  // Branch 2: claim present, check runs tests AND validate -> allowed.
  assert.equal(claimOk("check (tests + validate gate)",
    "node scripts/run-tests.mjs && node bin/cli.js validate"), true);
  // No claim is always fine, whatever check runs.
  assert.equal(claimOk(out, "node scripts/check-syntax.mjs"), true);
});

test("budget guard: repo + fresh-init instruction files fit with triggers intact", () => {
  const triggerLines = (text) =>
    text.split("\n").filter((l) => /^- [a-z0-9_-]+: /.test(l)).length;
  // This repo's own config, prepared exactly as sync prepares it.
  const root = fileURLToPath(new URL("..", import.meta.url));
  const config = loadConfig(root);
  prepareRenderConfig(root, config);
  const repoOut = renderInstructions(config,
    { numbered: true, lazySkills: true, skillDir: ".claude/skills" });
  const repoBytes = Buffer.byteLength(repoOut);
  assert.ok(repoBytes <= INSTRUCTION_BUDGET,
    `repo instruction file ${repoBytes} bytes, budget ${INSTRUCTION_BUDGET}, headroom ${INSTRUCTION_BUDGET - repoBytes}`);
  assert.ok(triggerLines(repoOut) >= 22,
    `repo triggers ${triggerLines(repoOut)} (size ${repoBytes}, headroom ${INSTRUCTION_BUDGET - repoBytes}) — triggers dropped to name-only?`);
  // A fresh init fixture (JS project, default profile).
  const dir = mkdtempSync(join(tmpdir(), "rh-budget-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({
    name: "demo", scripts: { test: "node --test", check: "node --check index.js" },
  }));
  initFull(dir, {});
  const initOut = readFileSync(join(dir, "CLAUDE.md"), "utf8");
  const initBytes = Buffer.byteLength(initOut);
  assert.ok(initBytes <= INSTRUCTION_BUDGET,
    `fresh-init CLAUDE.md ${initBytes} bytes, budget ${INSTRUCTION_BUDGET}, headroom ${INSTRUCTION_BUDGET - initBytes}`);
  assert.ok(triggerLines(initOut) >= 22,
    `fresh-init triggers ${triggerLines(initOut)} (size ${initBytes}, headroom ${INSTRUCTION_BUDGET - initBytes}) — triggers dropped to name-only?`);
});

test("validate: warns (not errors) within 5% of instruction budget", () => {
  const base = { name: "demo", problem: "p", skillIndex: [{ name: "debug-first", trigger: "when fixing a bug" }] };
  // Small render: no warning.
  assert.equal(instructionBudgetWarning({ ...base, rules: ["R."] }), null);
  // Pad a rule until the render lands within 5% of the budget.
  let padded = null;
  for (let n = 100; n < INSTRUCTION_BUDGET; n += 25) {
    const cfg = { ...base, rules: ["x".repeat(n)] };
    const bytes = Buffer.byteLength(renderInstructions(cfg,
      { numbered: true, lazySkills: true, skillDir: ".claude/skills" }));
    if (bytes >= INSTRUCTION_BUDGET * 0.95 && bytes <= INSTRUCTION_BUDGET) { padded = cfg; break; }
  }
  assert.ok(padded, "could not build a within-5% fixture");
  const warning = instructionBudgetWarning(padded);
  assert.match(warning, /within 5% of the 3072-byte budget/);
  const { errors, warnings, ok } = validateConfig(padded);
  assert.equal(ok, true);
  assert.deepEqual(errors, []);
  assert.ok(warnings.some((w) => /within 5%/.test(w)), warnings.join(" | "));
});
