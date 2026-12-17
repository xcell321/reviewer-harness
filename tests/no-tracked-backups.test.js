// tests/no-tracked-backups.test.js — repo guard.
// writeSafe leaves .bak / .bak.N / .pre-harness copies beside every file it
// overwrites. They are local safety copies, never source: .gitignore lists
// them, but an ignore rule does nothing for a file that is already tracked
// (and a push built from a directory walk, not from `git ls-files`, tracks
// them anyway). This test fails the build if any such path is tracked.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function trackedFiles() {
  try {
    const out = execFileSync("git", ["ls-files", "-z"], {
      cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    });
    return out.split("\0").filter(Boolean);
  } catch {
    return null; // not a git checkout (npm tarball) or git missing
  }
}

test("no backup files (*.bak, *.bak.N, *.pre-harness*) are tracked in git", (t) => {
  const files = trackedFiles();
  if (files === null || files.length === 0) {
    t.skip("not a git checkout");
    return;
  }
  const bad = files.filter((f) => /\.bak(\.\d+)?$/.test(f) || /\.pre-harness(\.\d+)?$/.test(f));
  assert.deepEqual(bad, [],
    `tracked backup files — run: git rm --cached ${bad.slice(0, 3).join(" ")} …\n` +
    `Build push/commit manifests from \`git ls-files\`, never from a directory walk.`);
});
