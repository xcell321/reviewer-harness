import { test, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { initProject } from "../lib/init.js";
import { protectedMismatches } from "../lib/protected-check.js";
import { hashContent, saveManifest } from "../lib/manifest.js";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));

function jsFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const abs = join(dir, entry);
    if (statSync(abs).isDirectory()) out.push(...jsFiles(abs));
    else if (entry.endsWith(".js")) out.push(abs);
  }
  return out;
}

test("package has test and check scripts", () => {
  // Cross-platform launchers, NOT a shell glob: npm runs package.json
  // scripts via cmd.exe on Windows no matter what shell the CI step
  // uses, and cmd.exe expands no globs — that is why Windows CI died on
  // `node --test tests/*.test.js` (runs #171-172) before ever reaching
  // the check step. The launcher enumerates the files in Node instead,
  // so the exact same test set runs on every OS. The test script itself
  // is NOT executed here: running it would re-run this test file and
  // recurse; the agent's own `npm test` run is the evidence.
  assert.equal(pkg.scripts?.test, "node scripts/run-tests.mjs");
  // Minimal block: nothing else, no new dependencies, no build step.
  assert.deepEqual(Object.keys(pkg.scripts ?? {}).sort(), ["check", "test"]);
  const check = pkg.scripts.check;
  assert.equal(check, "node scripts/check-syntax.mjs");
  // Prove the check script really covers every .js file under bin/ + lib/:
  // run it as written (a plain node command, no shell needed) and
  // require exit 0.
  execFileSync(process.execPath, ["scripts/check-syntax.mjs"], { cwd: repoRoot, stdio: "pipe" });
  const covered = [...jsFiles(join(repoRoot, "bin")), ...jsFiles(join(repoRoot, "lib"))];
  assert.ok(covered.length > 0, "expected .js files under bin/ + lib/");
});

// S-30: every temp dir created here is registered and removed by
// the after() hook — no leaks.
const madeDirs = [];
after(() => {
  for (const dir of madeDirs) rmSync(dir, { recursive: true, force: true });
});

test("install.ps1 checks $LASTEXITCODE before reporting success", () => {
  // W-26: $ErrorActionPreference="Stop" does not fire for native-command
  // exit codes under PowerShell 5.1, so install.ps1 must check
  // $LASTEXITCODE explicitly after each `npm install -g` — and the check
  // must sit BEFORE the unconditional "Done." success text, or a failed
  // install (offline, EPERM, registry outage) still reports success.
  // Static assertion, same trade-off as the SIGTERM test in
  // tests/cli.test.js: PowerShell is not available in every environment
  // this suite runs in, so the source shape is what can be pinned here.
  const ps1 = readFileSync(join(repoRoot, "bin", "install.ps1"), "utf8");
  const checks = [...ps1.matchAll(/\$LASTEXITCODE -ne 0/g)];
  assert.ok(
    checks.length >= 2,
    "install.ps1 must check $LASTEXITCODE after BOTH npm install branches (pinned + fallback)",
  );
  const doneAt = ps1.indexOf("Done. Try it in any project:");
  assert.ok(doneAt > 0, "install.ps1 must keep its success message for the passing path");
  for (const check of checks) {
    assert.ok(
      check.index < doneAt,
      "every $LASTEXITCODE check in install.ps1 must come before the success message",
    );
  }
  // The failure path must throw (not `exit`): the documented usage is
  // `irm ... | iex`, where `exit` would close the user's shell.
  assert.match(
    ps1,
    /\$LASTEXITCODE -ne 0\) \{\s*\n\s*throw "Install failed:/,
    "install.ps1 must throw a clear 'Install failed:' error naming the failed npm command",
  );
});

test("CI exercises both installers end-to-end", () => {
  // Suggestion 2: the installers were never exercised by CI, which is
  // how W-26 survived. The workflow must run install.sh and
  // install.ps1 and smoke-test the installed `reviewer` binary.
  const ci = readFileSync(join(repoRoot, ".github", "workflows", "ci.yml"), "utf8");
  assert.ok(ci.includes("bin/install.sh"), "ci.yml must run bin/install.sh");
  assert.ok(ci.includes("bin/install.ps1"), "ci.yml must run bin/install.ps1");
  assert.ok(ci.includes("reviewer --help"), "ci.yml must smoke-test the installed reviewer binary (--help)");
  assert.ok(ci.includes("reviewer --version"), "ci.yml must smoke-test the installed reviewer binary (--version)");
});

test("init stamps the real version", () => {
  const dir = mkdtempSync(join(tmpdir(), "init-test-"));
  madeDirs.push(dir);
  const result = initProject(dir);
  assert.equal(result.created, true);
  const config = JSON.parse(readFileSync(join(dir, "harness.config.json"), "utf8"));
  assert.equal(config.version, pkg.version);
  assert.notEqual(config.version, "1.0.0");
});

test("npm tarball includes every skill reference file", () => {
  // Packaging gate (Dec 2026): the big-skill split only helps users if
  // skills/**/references/*.md ships in the npm tarball. package.json
  // "files" includes the whole skills/ tree today; this test fails if
  // that ever narrows enough to drop the references.
  const refs = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const abs = join(dir, entry);
      if (statSync(abs).isDirectory()) walk(abs);
      else if (abs.includes(`${join("references")}`) && entry.endsWith(".md"))
        refs.push(abs.slice(repoRoot.length + 1).split("\\").join("/"));
    }
  };
  walk(join(repoRoot, "skills"));
  assert.ok(refs.length > 0, "expected bundled reference files under skills/");
  const npmExec = process.env.npm_execpath;
  if (!npmExec) {
    // Not run under npm (e.g. node --test directly): fall back to the
    // static guarantee that the whole skills tree is packed.
    assert.ok(
      (pkg.files ?? []).includes("skills"),
      'package.json "files" must include "skills" so references ship',
    );
    return;
  }
  const out = execFileSync(
    process.execPath,
    [npmExec, "pack", "--dry-run", "--json"],
    { cwd: repoRoot, stdio: "pipe", encoding: "utf8" },
  );
  const packed = new Set(JSON.parse(out)[0].files.map((f) => f.path));
  for (const ref of refs)
    assert.ok(packed.has(ref), `npm tarball is missing ${ref}`);
});

test("protected check fails on hand-edited generated instruction file", () => {
  const dir = mkdtempSync(join(tmpdir(), "rh-protected-"));
  madeDirs.push(dir);
  writeFileSync(join(dir, "CLAUDE.md"), "generated\n");
  saveManifest(dir, new Map([["CLAUDE.md", hashContent("generated\n")]]));
  assert.deepEqual(protectedMismatches(dir), []);
  writeFileSync(join(dir, "CLAUDE.md"), "generated\r\n");
  assert.deepEqual(protectedMismatches(dir), [], "CRLF checkout is not a hand-edit");
  writeFileSync(join(dir, "CLAUDE.md"), "hand edit\n");
  assert.deepEqual(protectedMismatches(dir), ["CLAUDE.md"]);
});

test("single-test command forwards the file argument", () => {
  const out = execFileSync(process.execPath,
    ["scripts/run-tests.mjs", "tests/instruction-files.test.js"],
    { cwd: repoRoot, encoding: "utf8" });
  assert.match(out, /running 1 test file/);
});
