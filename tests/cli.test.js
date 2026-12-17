import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/cli.js", import.meta.url));

// The expected tool version comes from package.json — never a
// hardcoded literal — so a version bump cannot stale these tests.
const PKG_VERSION = JSON.parse(
  readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8")
).version;
const PKG_VERSION_PATTERN = new RegExp(PKG_VERSION.replace(/\./g, "\\."));

function runCli(args, cwd) {
  return spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: "utf8" });
}

// S-30: every temp dir created here is registered and removed by
// the after() hook — no leaks.
const madeDirs = [];
function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), "rh-cli-"));
  madeDirs.push(dir);
  return dir;
}
after(() => {
  for (const dir of madeDirs) rmSync(dir, { recursive: true, force: true });
});

function writeConfig(dir, config) {
  writeFileSync(join(dir, "harness.config.json"), JSON.stringify(config, null, 2));
}

function writeSkill(dir, name = "safe-editing") {
  mkdirSync(join(dir, "skills"), { recursive: true });
  writeFileSync(
    join(dir, "skills", `${name}.md`),
    `---\ndescription: Test skill\n---\n\nTest skill body.\n`
  );
}

// --- Task 3: CLI flags and exit codes (F-B1, F-W5, F-W6) ---

test("help and version flags work", () => {
  const dir = tempDir();
  for (const args of [["--help"], ["-h"], ["sync", "--help"]]) {
    const r = runCli(args, dir);
    assert.equal(r.status, 0, `${args.join(" ")} should exit 0 (got ${r.status}): ${r.stderr}`);
    assert.match(r.stdout, /Usage/, `${args.join(" ")} should print usage`);
  }
  const v = runCli(["--version"], dir);
  assert.equal(v.status, 0, `--version should exit 0 (got ${v.status}): ${v.stderr}`);
  assert.match(v.stdout, PKG_VERSION_PATTERN, "--version should print the tool version");
});

test("unknown command exits 1", () => {
  const dir = tempDir();
  for (const cmd of ["boguscmd", "syncc"]) {
    const r = runCli([cmd], dir);
    assert.equal(r.status, 1, `"${cmd}" should exit 1 (got ${r.status})`);
    assert.match(r.stderr, new RegExp(`Unknown command "${cmd}"`), "stderr should name the unknown command");
    assert.match(r.stdout + r.stderr, /Usage/, "help text should be printed");
  }
  // The explicit `help` subcommand keeps working.
  const h = runCli(["help"], dir);
  assert.equal(h.status, 0, "`help` should exit 0");
  assert.match(h.stdout, /Usage/, "`help` should print usage");
});

test("missing subcommand exits 1", () => {
  const dir = tempDir();
  for (const args of [["skills"], ["skills", "add"], ["memory"], ["agents"], ["commands"]]) {
    const r = runCli(args, dir);
    assert.equal(r.status, 1, `"${args.join(" ")}" should exit 1 (got ${r.status})`);
    assert.match(r.stderr, /Usage/, `"${args.join(" ")}" should print usage on stderr`);
  }
});

// --- Task 4: honest messages (F-W7, F-W13, F-W11 CLI half) ---

test("global --dry-run does not claim success", () => {
  const dir = tempDir();
  const r = runCli(["global", "--dry-run"], dir);
  assert.equal(r.status, 0, `global --dry-run should exit 0 (got ${r.status}): ${r.stderr}`);
  assert.match(
    r.stdout,
    /Dry run complete — nothing was written\. Run without --dry-run to install\./,
    "dry-run should print the honest closing line"
  );
  assert.doesNotMatch(r.stdout, /Done:/, "dry-run must not print a Done: line claiming the install happened");
});

test("empty config sync reports nothing to sync", () => {
  const dir = tempDir();
  writeConfig(dir, { name: "t", rules: ["Do x."], runtimes: [], skills: [] });
  const r = runCli(["sync", "--dry-run"], dir);
  assert.equal(r.status, 0, `sync --dry-run should exit 0 (got ${r.status}): ${r.stderr}`);
  assert.match(
    r.stdout,
    /Nothing to sync — no runtimes and no skills are enabled\./,
    "empty sync should say explicitly that there is nothing to sync"
  );
  assert.match(r.stdout, /skills add <name>/, "empty sync should hint at the next action");
  // status: empty runtimes prints (none), matching the existing skills line.
  const s = runCli(["status"], dir);
  assert.equal(s.status, 0, `status should exit 0 (got ${s.status}): ${s.stderr}`);
  assert.match(s.stdout, /Runtimes:\n  \(none\)/, "status should print (none) under Runtimes:");
});

// --- Task 5: sync lifecycle (F-W3, F-W16 CLI half) ---

test("memory-index failure does not fail a successful sync", () => {
  const dir = tempDir();
  writeConfig(dir, { name: "t", rules: ["Do x."], runtimes: ["claude"], skills: ["safe-editing"] });
  writeSkill(dir);
  // Block the memory index write: INDEX.md as a directory makes
  // buildIndex throw EISDIR after sync itself already succeeded.
  mkdirSync(join(dir, "memory", "INDEX.md"), { recursive: true });
  const r = runCli(["sync"], dir);
  const out = r.stdout + r.stderr;
  assert.equal(r.status, 0, `sync should exit 0 despite the memory failure (got ${r.status}): ${r.stderr}`);
  assert.match(r.stdout, /claude → CLAUDE\.md: WRITTEN/, "per-runtime success lines should still print");
  assert.match(out, /Warning: memory index could not be updated/, "failure should be reported as a warning");
  assert.match(out, /EISDIR/, "warning should name the underlying error");
});

test("SIGTERM handler exists and exits cleanly", () => {
  // Static assertion: a real kill-mid-write test is impractical in
  // node:test — timing a SIGTERM to land inside a synchronous write
  // is inherently flaky, and the CLI finishes in milliseconds. What
  // this pins is that the handlers are registered at all (zero
  // handlers existed repo-wide before this fix).
  const source = readFileSync(CLI, "utf8");
  assert.match(source, /process\.on\("SIGTERM"/, "CLI should register a SIGTERM handler");
  assert.match(source, /process\.on\("SIGINT"/, "CLI should register a SIGINT handler");
});

test("cmdGlobal re-checks abortRequested after its install loops, before the Done: line", () => {
  // Static assertion, same rationale as the SIGTERM test above: a
  // real signal landing inside the one-write-wide window between
  // cmdGlobal's last per-file poll and its success line cannot be
  // timed reproducibly in node:test. What this pins is the guard
  // itself. cmdSync / cmdInit / cmdSkills-remove all re-check
  // abortRequested after their main loop; cmdGlobal's per-file poll
  // only sets its local `aborted` flag, so a signal arriving during
  // the FINAL writeSafe (handler deferred, syncInProgress still
  // true) used to fall through to "Done:" with exit 0.
  const source = readFileSync(CLI, "utf8");
  const start = source.indexOf("function cmdGlobal()");
  assert.notEqual(start, -1, "cmdGlobal exists in the CLI source");
  const body = source.slice(start, source.indexOf("function maxPositionals()", start));
  const guard = /if \(aborted \|\| \(!dryRun && abortRequested\)\)/;
  assert.match(body, guard, "cmdGlobal's post-loop branch must also honor abortRequested on a non-dry-run");
  const guardAt = body.search(guard);
  assert.ok(
    body.indexOf("syncInProgress = false;") < guardAt,
    "the guard runs after syncInProgress is cleared, mirroring the sibling commands"
  );
  assert.ok(
    guardAt < body.indexOf("Done: ${skills"),
    "the abort guard must come before the Done: success line, so an aborted run never reaches it"
  );
  assert.match(
    body,
    /Global install stopped by \$\{abortSignal \?\? "signal"\}/,
    "the aborted run prints the stopped-by-signal line"
  );
  assert.match(
    body,
    /process\.exitCode = signalExitCode\(abortSignal \?\? "SIGINT"\)/,
    "the aborted run maps to the conventional signal exit code (130/143)"
  );
});

// --- Verification catch (agent 11): typo'd flags must not crash (F-B1, full fix) ---
// The audit's F-B1 fix direction named typo'd flags explicitly ("any
// typo'd flag (--targt)") and allowed "wrap the top-level parse in
// try/catch". Task 3 only declared help/version, so `--targt` still
// crashed with a raw ERR_PARSE_ARGS_UNKNOWN_OPTION stack trace.

test("unknown flag prints a clean error, not a stack trace", () => {
  const dir = tempDir();
  for (const args of [["--targt"], ["sync", "--bogus"], ["--target"]]) {
    const r = runCli(args, dir);
    assert.equal(r.status, 1, `"${args.join(" ")}" should exit 1 (got ${r.status})`);
    assert.match(r.stderr, /Error: Unknown option|Error: .*option/i, "stderr should name the bad option cleanly");
    assert.doesNotMatch(r.stderr, /ERR_PARSE_ARGS_UNKNOWN_OPTION/, "no raw Node parse error code");
    assert.doesNotMatch(r.stderr, /node:internal/, "no raw Node stack trace");
    assert.doesNotMatch(r.stderr, /\n\s+at parseArgs/, "no parseArgs stack frame");
    assert.match(r.stderr, /Usage/, "help text should be printed so the user sees the real flags");
  }
});

test("unexpected errors keep their stack with --verbose only", () => {
  const dir = tempDir();
  writeConfig(dir, { name: "t", rules: ["Do x."], runtimes: ["claude"], skills: ["safe-editing"] });
  writeSkill(dir);
  // Block the instruction-file write: CLAUDE.md as a directory makes
  // sync throw (a wrapped "Sync failed — partial results" error).
  mkdirSync(join(dir, "CLAUDE.md"));
  const plain = runCli(["sync"], dir);
  assert.equal(plain.status, 1, `sync should exit 1 (got ${plain.status})`);
  assert.match(plain.stderr, /Sync failed/, "plain error should name the failure");
  assert.doesNotMatch(plain.stderr, /\n\s+at\s/, "plain error should stay a friendly one-liner, no stack");
  const verbose = runCli(["sync", "--verbose"], dir);
  assert.equal(verbose.status, 1, `sync --verbose should exit 1 (got ${verbose.status})`);
  assert.match(verbose.stderr, /Sync failed/, "verbose error should name the failure");
  assert.match(verbose.stderr, /\n\s+at sync \(/, "verbose error should include the stack trace");
});


// --- S-9: `skills remove` applies the sync itself when the project
// has sync state, so a removed skill stops being live in the
// runtimes immediately — no manual `sync` step left to forget.
// Pre-fix behavior: the receipt only said "Run sync to update the
// runtimes", and the skill's generated command/bundle files stayed
// on disk (and in every AI's menu) until the user ran sync by hand.

test("S-9: skills remove auto-syncs — generated command/bundle files are gone without a manual sync", () => {
  const dir = tempDir();
  // Full init installs + enables every bundled skill and syncs every
  // runtime, so the project definitely has sync state.
  const init = runCli(["init"], dir);
  assert.equal(init.status, 0, `init should exit 0 (got ${init.status}): ${init.stderr}`);
  const commandFile = join(dir, ".claude", "commands", "debug-first.md");
  const bundleFile = join(dir, ".qoder", "skills", "debug-first", "SKILL.md");
  assert.ok(existsSync(commandFile), "precondition: the skill's slash command was generated");
  assert.ok(existsSync(bundleFile), "precondition: the skill's bundle was generated");

  const r = runCli(["skills", "remove", "debug-first"], dir);
  assert.equal(r.status, 0, `remove should exit 0 (got ${r.status}): ${r.stderr}`);
  assert.match(r.stdout, /Skill "debug-first" disabled/, "receipt names the removal");
  assert.match(r.stdout, /sync applied automatically/, "receipt reports the automatic sync");
  assert.equal(existsSync(commandFile), false, "the slash command is gone without a manual sync");
  assert.equal(existsSync(bundleFile), false, "the skill bundle is gone without a manual sync");
  // Another skill's generated files are untouched by the removal.
  assert.ok(
    existsSync(join(dir, ".claude", "commands", "safe-editing.md")),
    "other skills stay live"
  );
});

test("S-9: skills remove without sync state prints the next step and writes no runtime files", () => {
  const dir = tempDir();
  // --minimal creates only the config; add installs + enables the
  // skill. Nothing was ever synced, so there is no sync state.
  const minimal = runCli(["init", "--minimal"], dir);
  assert.equal(minimal.status, 0, `init --minimal should exit 0 (got ${minimal.status}): ${minimal.stderr}`);
  const add = runCli(["skills", "add", "debug-first"], dir);
  assert.equal(add.status, 0, `add should exit 0 (got ${add.status}): ${add.stderr}`);

  const r = runCli(["skills", "remove", "debug-first"], dir);
  assert.equal(r.status, 0, `remove should exit 0 (got ${r.status}): ${r.stderr}`);
  assert.match(r.stdout, /Run "sync" to update the runtimes\./, "receipt gives the next step");
  assert.doesNotMatch(r.stdout, /sync applied automatically/, "no auto-sync without sync state");
  assert.equal(existsSync(join(dir, ".claude")), false, "no runtime output was created");
});

// --- v1.22: short command names — the `reviewer` bin alias and the
// check / cmd / ls / rm short forms. The long forms must keep working;
// these tests pin that both spellings reach the same dispatch.

test("package.json exposes both bin names", () => {
  const pkg = JSON.parse(
    readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8")
  );
  assert.equal(pkg.bin.reviewer, "./bin/cli.js", "the short `reviewer` command is installed");
  assert.equal(pkg.bin["reviewer-harness"], "./bin/cli.js", "the long command keeps working");
});

test("check is an alias for validate", () => {
  const dir = tempDir();
  writeConfig(dir, { name: "t", rules: ["Do x."], runtimes: [], skills: [] });
  const long = runCli(["validate"], dir);
  const short = runCli(["check"], dir);
  assert.equal(short.status, long.status, "check exits like validate");
  assert.equal(short.stdout, long.stdout, "check prints exactly what validate prints");
});

test("cmd and ls aliases reach the grouped commands", () => {
  const dir = tempDir();
  writeConfig(dir, { name: "t", rules: ["Do x."], runtimes: [], skills: [] });
  const cmds = runCli(["commands", "list"], dir);
  const cmdAlias = runCli(["cmd", "ls"], dir);
  assert.equal(cmdAlias.status, 0, `cmd ls should exit 0 (got ${cmdAlias.status}): ${cmdAlias.stderr}`);
  assert.equal(cmdAlias.stdout, cmds.stdout, "cmd ls prints the commands list");
  const skills = runCli(["skills", "list"], dir);
  const skillsAlias = runCli(["skills", "ls"], dir);
  assert.equal(skillsAlias.stdout, skills.stdout, "skills ls prints the skills list");
  const agentsAlias = runCli(["agents", "ls"], dir);
  assert.equal(agentsAlias.status, 0, "agents ls exits 0");
});

test("context: malformed config surfaces the parse error; missing config stays project-only (Suggestion 14)", () => {
  const bad = tempDir();
  const memBad = runCli(["memory", "init"], bad);
  assert.equal(memBad.status, 0, `memory init should exit 0 (got ${memBad.status}): ${memBad.stderr}`);
  writeFileSync(join(bad, "harness.config.json"), "{ not json");
  const r = runCli(["context", "anything"], bad);
  assert.equal(r.status, 1, `context with a malformed config should exit 1 (got ${r.status})`);
  assert.match(r.stderr, /Config is not valid JSON/, "the friendly loadConfig parse error surfaces");

  const plain = tempDir();
  const memPlain = runCli(["memory", "init"], plain);
  assert.equal(memPlain.status, 0, `memory init should exit 0 (got ${memPlain.status}): ${memPlain.stderr}`);
  const ok = runCli(["context", "anything"], plain);
  assert.equal(ok.status, 0, `context with NO config should still work project-only (got ${ok.status}): ${ok.stderr}`);
  assert.match(ok.stdout, /Context for: "anything"/);
});

test("memory search hello names the unsupported subcommand, not the trailing argument (Suggestion 20)", () => {
  const dir = tempDir();
  const r = runCli(["memory", "search", "hello"], dir);
  assert.equal(r.status, 1, `memory search hello should exit 1 (got ${r.status})`);
  assert.match(r.stderr, /unexpected argument: search/, "the error names the FIRST unsupported token");
  assert.doesNotMatch(r.stderr, /unexpected argument: hello/, "the trailing argument is not blamed");
  assert.match(
    r.stderr,
    /Valid subcommands for "memory": init, index, list/,
    "the error hints the valid subcommands"
  );
});

test("memory ls and skills rm aliases work", () => {
  const dir = tempDir();
  const minimal = runCli(["init", "--minimal"], dir);
  assert.equal(minimal.status, 0, `init --minimal should exit 0 (got ${minimal.status}): ${minimal.stderr}`);
  const mem = runCli(["memory", "init"], dir);
  assert.equal(mem.status, 0, `memory init should exit 0 (got ${mem.status}): ${mem.stderr}`);
  const list = runCli(["memory", "list"], dir);
  const ls = runCli(["memory", "ls"], dir);
  assert.equal(ls.status, list.status, "memory ls exits like memory list");
  assert.equal(ls.stdout, list.stdout, "memory ls prints the memory list");
  const add = runCli(["skills", "add", "debug-first"], dir);
  assert.equal(add.status, 0, `skills add should exit 0 (got ${add.status}): ${add.stderr}`);
  const rm = runCli(["skills", "rm", "debug-first"], dir);
  assert.equal(rm.status, 0, `skills rm should exit 0 (got ${rm.status}): ${rm.stderr}`);
  assert.match(rm.stdout, /Skill "debug-first" disabled/, "rm removes like remove");
});
