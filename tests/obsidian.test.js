// tests/obsidian.test.js — `reviewer init --obsidian <vault>`:
// memory/ becomes a junction/symlink to <vault>/<project>/ so agent
// notes appear in Obsidian with no copy step. Safety: existing notes
// are moved (never deleted), conflicts and foreign links refuse.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  readlinkSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { initFull } from "../lib/init.js";
import { linkMemoryToVault, planObsidianLink, vaultFolderName } from "../lib/obsidian.js";

const CLI = fileURLToPath(new URL("../bin/cli.js", import.meta.url));
const made = [];
function tempDir(prefix) {
  const d = mkdtempSync(join(tmpdir(), prefix));
  made.push(d);
  return d;
}
after(() => {
  for (const d of made) {
    // Remove a memory junction itself first (never recursive through
    // it — on Windows that can delete the vault target's contents).
    try {
      const link = join(d, "memory");
      if (lstatSync(link).isSymbolicLink()) rmSync(link, { force: true });
    } catch { /* no link */ }
    rmSync(d, { recursive: true, force: true });
  }
});

function project() {
  const dir = tempDir("rh-obs-proj-");
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "portfolio", scripts: { test: "node --test" } }));
  return dir;
}
function vault() {
  const dir = tempDir("rh-obs-vault-");
  mkdirSync(join(dir, ".obsidian"));
  return dir;
}

test("obsidian: init links memory/ into <vault>/<project>/ and seeds there", () => {
  const dir = project(), v = vault();
  const r = initFull(dir, { obsidian: v });
  assert.equal(r.obsidian.linked, true);
  assert.ok(lstatSync(join(dir, "memory")).isSymbolicLink(), "memory/ is a link");
  assert.ok(existsSync(join(v, "portfolio", "project.md")), "starter note landed in the vault");
  assert.ok(existsSync(join(v, "portfolio", "INDEX.md")), "index generated in the vault");
  // A note written through memory/ is the same file in Obsidian.
  writeFileSync(join(dir, "memory", "agent-note.md"), "# learned\n");
  assert.equal(readFileSync(join(v, "portfolio", "agent-note.md"), "utf8"), "# learned\n");
  const cfg = JSON.parse(readFileSync(join(dir, "harness.config.json"), "utf8"));
  assert.equal(cfg.vaultPath, v, "vaultPath recorded for context retrieval");
  assert.match(readFileSync(join(dir, ".gitignore"), "utf8"), /^\/memory\r?$/m, "link itself gitignored");
});

test("obsidian: re-init is idempotent (already linked, nothing moved)", () => {
  const dir = project(), v = vault();
  initFull(dir, { obsidian: v });
  const r = initFull(dir, { obsidian: v });
  assert.equal(r.obsidian.alreadyLinked, true);
  assert.equal(r.obsidian.moved, 0);
});

test("obsidian: existing memory notes are moved into the vault, not deleted", () => {
  const dir = project(), v = vault();
  mkdirSync(join(dir, "memory"));
  writeFileSync(join(dir, "memory", "old-note.md"), "keep me\n");
  const r = linkMemoryToVault(dir, v, "portfolio");
  assert.equal(r.moved, 1);
  assert.equal(readFileSync(join(v, "portfolio", "old-note.md"), "utf8"), "keep me\n");
  assert.ok(lstatSync(join(dir, "memory")).isSymbolicLink());
});

test("obsidian: name conflict refuses and changes nothing", () => {
  const dir = project(), v = vault();
  mkdirSync(join(dir, "memory"));
  writeFileSync(join(dir, "memory", "project.md"), "mine\n");
  mkdirSync(join(v, "portfolio"));
  writeFileSync(join(v, "portfolio", "project.md"), "vault's\n");
  assert.throws(() => linkMemoryToVault(dir, v, "portfolio"), /already there: project\.md/);
  assert.equal(readFileSync(join(dir, "memory", "project.md"), "utf8"), "mine\n");
  assert.ok(!lstatSync(join(dir, "memory")).isSymbolicLink(), "real folder untouched");
});

test("obsidian: a link pointing elsewhere is never retargeted", () => {
  const dir = project(), v = vault(), other = tempDir("rh-obs-other-");
  symlinkSync(other, join(dir, "memory"), process.platform === "win32" ? "junction" : "dir");
  assert.throws(() => linkMemoryToVault(dir, v, "portfolio"), /refusing to retarget/);
});

test("obsidian: missing vault fails clearly, creates nothing", () => {
  const dir = project();
  const missing = join(dir, "no-such-vault");
  assert.throws(() => planObsidianLink(dir, missing, "portfolio"), /Obsidian vault not found/);
  assert.ok(!existsSync(missing));
  assert.throws(() => initFull(dir, { obsidian: missing }), /Obsidian vault not found/);
  assert.ok(!existsSync(join(dir, "harness.config.json")), "fails before installing anything");
});

test("obsidian: dry-run plans the link, writes nothing", () => {
  const dir = project(), v = vault();
  const r = initFull(dir, { dryRun: true, obsidian: v });
  assert.equal(r.obsidian.vaultProjectDir, join(v, "portfolio"));
  assert.ok(!existsSync(join(dir, "memory")));
  assert.ok(!existsSync(join(v, "portfolio")));
});

test("obsidian: folder name is sanitized (no traversal, no hidden folder)", () => {
  assert.equal(vaultFolderName("../../etc", "/x/proj"), "etc");
  assert.equal(vaultFolderName("a/b\\c:d", "/x/proj"), "a-b-c-d");
  assert.equal(vaultFolderName("", "/x/my-app"), "my-app");
});

test("obsidian CLI: init --obsidian links; --minimal --obsidian is refused", () => {
  const dir = project(), v = vault();
  const ok = spawnSync(process.execPath, [CLI, "init", "--obsidian", v], { cwd: dir, encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /Obsidian: memory\/ linked/);
  assert.ok(existsSync(join(v, "portfolio", "project.md")));
  const dir2 = project();
  const bad = spawnSync(process.execPath, [CLI, "init", "--minimal", "--obsidian", v], { cwd: dir2, encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /--obsidian needs the full init/);
});
