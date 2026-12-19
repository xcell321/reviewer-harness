import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ensureGitignorePatterns, HARNESS_GITIGNORE_PATTERNS } from "../lib/gitignore.js";
import { initFull } from "../lib/init.js";

const madeDirs = [];
after(() => {
  for (const dir of madeDirs) rmSync(dir, { recursive: true, force: true });
});
function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), "gitignore-guard-"));
  madeDirs.push(dir);
  return dir;
}

test("harness repo: gitignore step is skipped, .gitignore byte-identical", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "reviewer-harness" }));
  mkdirSync(join(dir, "bin"));
  writeFileSync(join(dir, "bin", "cli.js"), "// cli\n");
  mkdirSync(join(dir, "skills"));
  const before = "node_modules/\n";
  writeFileSync(join(dir, ".gitignore"), before);
  const r = ensureGitignorePatterns(dir, HARNESS_GITIGNORE_PATTERNS);
  assert.equal(r.skipped, true);
  assert.match(r.reason, /reviewer-harness repo/);
  assert.equal(readFileSync(join(dir, ".gitignore"), "utf8"), before);
});

test("ordinary user project: gitignore block still written", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "my-app" }));
  const r = ensureGitignorePatterns(dir, HARNESS_GITIGNORE_PATTERNS);
  assert.equal(r.updated, true);
  const text = readFileSync(join(dir, ".gitignore"), "utf8");
  for (const p of HARNESS_GITIGNORE_PATTERNS) assert.ok(text.split(/\r?\n/).includes(p));
});

test("this repo's own .gitignore never ignores skills/", () => {
  const text = readFileSync(new URL("../.gitignore", import.meta.url), "utf8");
  const bad = text.split(/\r?\n/).map((l) => l.trim()).filter((l) =>
    ["/skills/", "skills/", "/skills", "skills", "skills/*", "**/skills"].includes(l));
  assert.deepEqual(bad, []);
});

test("harness repo: reviewer init leaves .gitignore byte-identical, skip reported", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "reviewer-harness" }));
  mkdirSync(join(dir, "bin"));
  writeFileSync(join(dir, "bin", "cli.js"), "// cli\n");
  mkdirSync(join(dir, "skills"));
  const before = "node_modules/\n";
  writeFileSync(join(dir, ".gitignore"), before);
  const r = initFull(dir);
  assert.equal(r.gitignore.skipped, true);
  assert.match(r.gitignore.reason, /reviewer-harness repo/);
  assert.equal(readFileSync(join(dir, ".gitignore"), "utf8"), before);
});
