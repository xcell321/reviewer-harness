import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { sync } from "../lib/sync.js";
import { initFull } from "../lib/init.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const madeDirs = [];
after(() => { for (const d of madeDirs) rmSync(d, { recursive: true, force: true }); });
function tempDir() { const d = mkdtempSync(join(tmpdir(), "fixue-")); madeDirs.push(d); return d; }
function removeRefactor(dir) {
  execFileSync(process.execPath, [join(repoRoot, "bin", "cli.js"), "skills", "remove", "refactor"],
    { cwd: dir, encoding: "utf8" });
}

test("A: line appended to generated refactor.md survives sync + remove", () => {
  const dir = tempDir(); initFull(dir);
  const cmd = join(dir, ".claude", "commands", "refactor.md");
  appendFileSync(cmd, "\nMY OWN LINE\n");
  sync({ targetDir: dir });
  removeRefactor(dir);
  assert.equal(existsSync(cmd), true);
  assert.match(readFileSync(cmd, "utf8"), /MY OWN LINE/);
});

test("B: newest own refactor.md (v2) is restored on remove, v1 kept", () => {
  const dir = tempDir(); initFull(dir);
  const cmd = join(dir, ".claude", "commands", "refactor.md");
  writeFileSync(cmd, "# Mine v1\n");
  sync({ targetDir: dir });
  writeFileSync(cmd, "# Mine v2\n");
  sync({ targetDir: dir });
  removeRefactor(dir);
  assert.equal(readFileSync(cmd, "utf8"), "# Mine v2\n");
  assert.equal(readFileSync(cmd + ".pre-harness.1", "utf8"), "# Mine v1\n");
});

test("C: line appended, remove with no sync in between, line preserved", () => {
  const dir = tempDir(); initFull(dir);
  const cmd = join(dir, ".claude", "commands", "refactor.md");
  appendFileSync(cmd, "\nMY OWN LINE\n");
  removeRefactor(dir);
  assert.equal(existsSync(cmd), true);
  assert.match(readFileSync(cmd, "utf8"), /MY OWN LINE/);
});
