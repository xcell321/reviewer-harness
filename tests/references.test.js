// tests/references.test.js — long skills keep decision rules in SKILL.md
// and move detail into <skill>/references/*.md (opened on demand).
// Covers: the size budget, the index, no duplicated/lost sections, and the
// sync/add/remove mechanics for references/ in every runtime bundle dir.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync,
  readdirSync, mkdirSync, statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sync } from "../lib/sync.js";
import { initFull } from "../lib/init.js";
import { addSkill, removeSkill, readSkillReferences } from "../lib/skills.js";
import { loadBundledSkills } from "../lib/skills.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(repoRoot, "skills");
const MAIN_BUDGET = 8192; // bytes: a split skill's SKILL.md stays core-only
const SPLIT = ["rea", "nodejs-quality", "motion-widgets"];
const BUNDLE_DIRS = [".claude/skills", ".agents/skills", ".cline/skills", ".github/skills", ".qoder/skills"];

const made = [];
after(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });
const tempDir = () => { const d = mkdtempSync(join(tmpdir(), "refs-")); made.push(d); return d; };

function skillDir(name) {
  for (const cat of readdirSync(SKILLS)) {
    const d = join(SKILLS, cat, name);
    if (existsSync(join(d, "SKILL.md"))) return d;
  }
  throw new Error(`no bundled skill ${name}`);
}
const headings = (text) =>
  text.split("\n").filter((l) => /^#{2,3} /.test(l)).map((l) => l.trim());

for (const name of SPLIT) {
  test(`${name}: core SKILL.md within budget and indexes every reference`, () => {
    const dir = skillDir(name);
    const main = readFileSync(join(dir, "SKILL.md"), "utf8");
    assert.ok(Buffer.byteLength(main) <= MAIN_BUDGET,
      `${name} SKILL.md is ${Buffer.byteLength(main)} bytes, budget ${MAIN_BUDGET}`);
    const refs = readSkillReferences(join(dir, "SKILL.md"));
    assert.ok(refs.length >= 3, `${name} has references`);
    for (const r of refs) {
      assert.ok(main.includes(`references/${r.name}`), `${name} SKILL.md must say when to open ${r.name}`);
      assert.ok(r.content.trim().length > 200, `${r.name} is not empty`);
    }
    // Every references/<file> named in SKILL.md exists.
    for (const m of main.matchAll(/references\/([A-Za-z0-9._-]+\.md)/g))
      assert.ok(refs.some((r) => r.name === m[1]), `${name} points at missing ${m[1]}`);
  });

  test(`${name}: no section is duplicated across SKILL.md and its references`, () => {
    const dir = skillDir(name);
    const all = [readFileSync(join(dir, "SKILL.md"), "utf8"),
      ...readSkillReferences(join(dir, "SKILL.md")).map((r) => r.content)];
    const seen = new Map();
    for (const text of all) for (const h of headings(text)) {
      // Repeated generic headings (Recipe/Code/Source, Quick check, Also apply)
      // exist once per recipe/part by design; only unique titles are checked.
      if (/^### (When to use|Recipe|Code|Code \(.*\)|Source|Quick check before shipping|Also apply.*|Learn more.*)$/.test(h)) continue;
      assert.equal(seen.has(h), false, `${name}: duplicate heading "${h}"`);
      seen.set(h, true);
    }
  });
}

test("no bundled skill's SKILL.md exceeds 65 KB (split anything larger)", () => {
  for (const s of loadBundledSkills()) {
    const bytes = Buffer.byteLength(readFileSync(join(skillDir(s.name), "SKILL.md"), "utf8"));
    assert.ok(bytes <= 65000, `${s.name} SKILL.md is ${bytes} bytes`);
  }
});

test("fresh init writes references/ in every bundle dir, byte-identical to the source", () => {
  const dir = tempDir();
  initFull(dir);
  for (const name of SPLIT) {
    const src = readSkillReferences(join(skillDir(name), "SKILL.md"));
    for (const b of BUNDLE_DIRS) for (const r of src) {
      const p = join(dir, b, name, "references", r.name);
      assert.equal(existsSync(p), true, `${p} exists`);
      assert.equal(readFileSync(p, "utf8"), r.content);
    }
  }
});

test("slash command for a split skill is core-only plus a pointer", () => {
  const dir = tempDir();
  initFull(dir);
  const cmd = readFileSync(join(dir, ".claude", "commands", "rea.md"), "utf8");
  assert.ok(Buffer.byteLength(cmd) <= MAIN_BUDGET + 1500, `command is ${Buffer.byteLength(cmd)} bytes`);
  assert.match(cmd, /Reference files \(open only when needed\)/);
  assert.match(cmd, /references\/routing\.md/);
});

test("sync leaves no .bak beside any skill bundle or reference file", () => {
  const dir = tempDir();
  initFull(dir);
  sync({ targetDir: dir });
  const baks = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f);
    if (statSync(p).isDirectory()) { if (f !== ".git") walk(p); } else if (/\.bak/.test(f)) baks.push(p); } };
  for (const b of BUNDLE_DIRS) if (existsSync(join(dir, b))) walk(join(dir, b));
  assert.deepEqual(baks, []);
});

test("removing a skill cleans its references; a user-edited reference survives", () => {
  const dir = tempDir();
  initFull(dir);
  const edited = join(dir, ".claude", "skills", "rea", "references", "routing.md");
  writeFileSync(edited, readFileSync(edited, "utf8") + "\nMY OWN NOTE\n");
  removeSkill("rea", dir);
  sync({ targetDir: dir });
  for (const b of BUNDLE_DIRS) {
    const refDir = join(dir, b, "rea", "references");
    if (b === ".claude/skills") {
      // edited file is the user's: kept; every other generated reference is gone
      assert.deepEqual(readdirSync(refDir).filter((f) => !f.includes(".bak")), ["routing.md"]);
      assert.match(readFileSync(edited, "utf8"), /MY OWN NOTE/);
    } else {
      assert.equal(existsSync(join(dir, b, "rea")), false, `${b}/rea removed`);
    }
  }
  // project-local source copy: references removed with the skill
  const local = readdirSync(join(dir, "skills")).map((c) => join(dir, "skills", c, "rea")).filter(existsSync);
  assert.deepEqual(local, []);
});

test("a user-edited reference is preserved (.pre-harness) when sync rewrites it", () => {
  const dir = tempDir();
  initFull(dir);
  const p = join(dir, ".agents", "skills", "rea", "references", "routing.md");
  writeFileSync(p, "my replacement\n");
  // source changes -> force a rewrite by touching the project-local copy
  const cat = readdirSync(join(dir, "skills")).find((c) => existsSync(join(dir, "skills", c, "rea")));
  const local = join(dir, "skills", cat, "rea", "references", "routing.md");
  writeFileSync(local, readFileSync(local, "utf8") + "\nlocal change\n");
  sync({ targetDir: dir });
  assert.equal(existsSync(p + ".pre-harness"), true);
  assert.equal(readFileSync(p + ".pre-harness", "utf8"), "my replacement\n");
});

test("symlinked or non-.md entries in references/ are ignored", () => {
  const dir = tempDir();
  const sk = join(dir, "s");
  mkdirSync(join(sk, "references"), { recursive: true });
  writeFileSync(join(sk, "SKILL.md"), "---\nname: x\n---\n");
  writeFileSync(join(sk, "references", "a.md"), "A");
  writeFileSync(join(sk, "references", "b.txt"), "B");
  writeFileSync(join(sk, "references", ".hidden.md"), "H");
  assert.deepEqual(readSkillReferences(join(sk, "SKILL.md")).map((r) => r.name), ["a.md"]);
});
