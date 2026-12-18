// tests/remove.test.js — `reviewer remove` uninstalls the harness:
// generated files deleted, user originals restored, edits and memory
// notes kept, config preserved as .pre-harness.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { initFull } from "../lib/init.js";
import { removeHarness } from "../lib/remove.js";

const CLI = fileURLToPath(new URL("../bin/cli.js", import.meta.url));
const madeDirs = [];
after(() => {
  for (const dir of madeDirs) rmSync(dir, { recursive: true, force: true });
});
function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), "rh-remove-"));
  madeDirs.push(dir);
  return dir;
}

test("remove: generated deleted, original restored, edit + notes kept, config preserved", () => {
  const dir = tempDir();
  writeFileSync(join(dir, "CLAUDE.md"), "# My own Claude rules\n");
  writeFileSync(join(dir, ".gitignore"), "node_modules/\n");
  writeFileSync(join(dir, "app.js"), "console.log(1);\n");
  initFull(dir, { profile: "minimal" });
  assert.ok(existsSync(join(dir, "CLAUDE.md.pre-harness")));
  writeFileSync(join(dir, "memory", "my-note.md"), "# Mine\n\nkeep me [[project]]\n");
  writeFileSync(join(dir, "GEMINI.md"), readFileSync(join(dir, "GEMINI.md"), "utf8") + "\nmy edit\n");

  const dry = removeHarness(dir, { dryRun: true });
  assert.ok(dry.removed.includes("CLAUDE.md"));
  assert.ok(existsSync(join(dir, "CLAUDE.md")), "dry-run deletes nothing");
  assert.ok(existsSync(join(dir, "harness.config.json")));

  const r = removeHarness(dir);
  assert.ok(r.removed.length > 10, `removed ${r.removed.length} generated files`);
  assert.deepEqual(r.restored, ["CLAUDE.md"]);
  assert.equal(readFileSync(join(dir, "CLAUDE.md"), "utf8"), "# My own Claude rules\n");
  assert.equal(existsSync(join(dir, "CLAUDE.md.pre-harness")), false);
  // Edited generated file is the user's now — kept.
  assert.match(readFileSync(join(dir, "GEMINI.md"), "utf8"), /my edit/);
  assert.ok(r.kept.some((k) => k.file === "GEMINI.md"));
  // Config preserved, manifest gone, generated dirs gone.
  assert.equal(existsSync(join(dir, "harness.config.json")), false);
  assert.ok(existsSync(join(dir, "harness.config.json.pre-harness")));
  assert.equal(existsSync(join(dir, ".harness-manifest.json")), false);
  assert.equal(existsSync(join(dir, ".claude")), false);
  assert.equal(existsSync(join(dir, ".agents")), false);
  assert.equal(existsSync(join(dir, "skills")), false);
  assert.equal(existsSync(join(dir, "opencode.json")), false);
  // Memory notes stay; generated index goes.
  assert.ok(existsSync(join(dir, "memory", "my-note.md")));
  assert.equal(existsSync(join(dir, "memory", "INDEX.md")), false);
  // User files + gitignore user lines stay, harness block stripped.
  assert.ok(existsSync(join(dir, "app.js")));
  const gi = readFileSync(join(dir, ".gitignore"), "utf8");
  assert.match(gi, /node_modules\//);
  assert.doesNotMatch(gi, /reviewer-harness|CLAUDE\.md/);

  // Fresh init after remove works (the delete-all + re-add flow).
  initFull(dir, { profile: "minimal" });
  assert.ok(existsSync(join(dir, "harness.config.json")));
  assert.ok(existsSync(join(dir, ".claude", "skills")));
});

test("remove: CLI command runs and --dry-run deletes nothing", () => {
  const dir = tempDir();
  initFull(dir, { profile: "minimal" });
  const dry = spawnSync("node", [CLI, "remove", "--dry-run", "--target", dir], { encoding: "utf8" });
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /Would remove \d+ generated/);
  assert.ok(existsSync(join(dir, "harness.config.json")));
  const run = spawnSync("node", [CLI, "remove", "--target", dir], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /Harness uninstalled/);
  assert.equal(existsSync(join(dir, "harness.config.json")), false);
});

test("remove: empty project is a no-op, not an error", () => {
  const dir = tempDir();
  const r = removeHarness(dir);
  assert.deepEqual(r.removed, []);
  assert.equal(r.configPreserved, null);
});
