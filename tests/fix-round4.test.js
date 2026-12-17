import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { sync } from "../lib/sync.js";
import { initFull } from "../lib/init.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const madeDirs = [];
after(() => { for (const d of madeDirs) rmSync(d, { recursive: true, force: true }); });
function tempDir() { const d = mkdtempSync(join(tmpdir(), "fixr4-")); madeDirs.push(d); return d; }

test("own refactor.md written after init survives sync + remove", () => {
  const dir = tempDir(); initFull(dir);
  const mine = "# Mine\nmy way\n";
  const cmd = join(dir, ".claude", "commands", "refactor.md");
  writeFileSync(cmd, mine);
  sync({ targetDir: dir });
  execFileSync(process.execPath, [join(repoRoot, "bin", "cli.js"), "skills", "remove", "refactor"],
    { cwd: dir, encoding: "utf8" });
  assert.equal(existsSync(cmd), true);
  assert.equal(readFileSync(cmd, "utf8"), mine);
});

test("own CLAUDE.md written after init survives sync + 4 changing syncs", () => {
  const dir = tempDir(); initFull(dir);
  const mine = "# My own rules\nNever delete this.\n";
  writeFileSync(join(dir, "CLAUDE.md"), mine);
  sync({ targetDir: dir });
  for (let i = 1; i <= 4; i++) {
    const cfg = JSON.parse(readFileSync(join(dir, "harness.config.json"), "utf8"));
    cfg.rules = [`Rule version ${i}.`];
    writeFileSync(join(dir, "harness.config.json"), JSON.stringify(cfg, null, 2));
    sync({ targetDir: dir });
  }
  assert.equal(readFileSync(join(dir, "CLAUDE.md.pre-harness"), "utf8"), mine);
});
