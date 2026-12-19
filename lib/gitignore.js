// lib/gitignore.js — keep the whole harness local-only in user
// projects: generated instruction files, skill bundles/commands,
// config, manifest, memory, installed skills, and backups must never
// leak into the user's git history on push.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { writeSafe, isRealInside } from "./write-safe.js";

export const BAK_PATTERN = "*.bak*";

// Root-anchored where the harness writes at the project root, so a
// nested file with the same name stays committable. `.github/skills/`
// only — never `.github/` itself (workflows stay committable).
export const HARNESS_GITIGNORE_PATTERNS = [
  BAK_PATTERN,
  "*.pre-harness*",
  "/.clinerules",
  "/CLAUDE.md",
  "/GEMINI.md",
  "/harness.config.json",
  "/.harness-manifest.json",
  "/opencode.json",
  "/.agents/",
  "/.claude/",
  "/.cline/",
  "/.github/skills/",
  "/.opencode/",
  "/.qoder/",
  "/memory/",
  "/memory", // junction/symlink form (--obsidian): git sees a link, not a folder
  "/skills/",
  "/.reviewer-harness/",
];

// True only for the harness repo itself (or a fork/clone): package
// name matches AND bin/cli.js AND skills/ exist at the root. All
// three together keep a user project from matching by accident.
// Unreadable/invalid package.json = user project, never a crash.
export function isHarnessRepo(targetDir) {
  try {
    const pkg = JSON.parse(readFileSync(join(targetDir, "package.json"), "utf8"));
    return (
      pkg.name === "reviewer-harness" &&
      existsSync(join(targetDir, "bin", "cli.js")) &&
      existsSync(join(targetDir, "skills"))
    );
  } catch {
    return false;
  }
}

// Ensure each pattern is a line in <targetDir>/.gitignore, creating
// the file when missing. Idempotent: existing lines are never
// duplicated. dryRun reports what would be added, writes nothing.
// In the harness repo itself the step is skipped: its harness paths
// (skills/, memory/, generated bundles) are tracked on purpose, and
// appending the user-project block would silently ignore new files.
export function ensureGitignorePatterns(targetDir, patterns, { dryRun = false } = {}) {
  if (isHarnessRepo(targetDir))
    return {
      exists: existsSync(join(targetDir, ".gitignore")),
      created: false,
      updated: false,
      added: [],
      suggested: [],
      suggestion: null,
      skipped: true,
      reason: "this is the reviewer-harness repo; its harness paths are tracked on purpose",
    };
  const file = join(targetDir, ".gitignore");
  const exists = existsSync(file);
  if (exists && !isRealInside(targetDir, file))
    throw new Error(`${file} resolves outside the target directory — refusing to edit`);
  const content = exists ? readFileSync(file, "utf8") : "";
  const lines = content.split(/\r?\n/).map((line) => line.trim());
  // An existing unanchored line (`CLAUDE.md`) already covers the
  // anchored pattern (`/CLAUDE.md`) — don't add a duplicate.
  const covered = new Set(lines.flatMap((line) => [line, line.replace(/^\//, "")]));
  const missing = patterns.filter(
    (pattern) => !covered.has(pattern) && !covered.has(pattern.replace(/^\//, ""))
  );
  if (!missing.length)
    return { exists, created: false, updated: false, added: [], suggested: [], suggestion: null };
  if (dryRun)
    return { exists, created: false, updated: false, added: [], wouldAdd: missing, suggested: [], suggestion: null };
  let suffix = "";
  if (content.length && !content.endsWith("\n")) suffix += "\n";
  if (!lines.includes("# reviewer-harness")) suffix += "# reviewer-harness\n";
  suffix += missing.map((pattern) => `${pattern}\n`).join("");
  writeSafe(file, content + suffix);
  return { exists: true, created: !exists, updated: true, added: missing, suggested: [], suggestion: null };
}
