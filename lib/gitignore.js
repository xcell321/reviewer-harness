// lib/gitignore.js — keep harness backups local-only in user projects.
// Legacy .bak copies (pre-1.30) may sit beside generated files; the
// project's .gitignore carries `*.bak*` so they never get committed.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { writeSafe, isRealInside } from "./write-safe.js";

export const BAK_PATTERN = "*.bak*";

// Ensure each pattern is a line in <targetDir>/.gitignore, creating
// the file when missing. Idempotent: existing lines are never
// duplicated. dryRun reports what would be added, writes nothing.
export function ensureGitignorePatterns(targetDir, patterns, { dryRun = false } = {}) {
  const file = join(targetDir, ".gitignore");
  const exists = existsSync(file);
  if (exists && !isRealInside(targetDir, file))
    throw new Error(`${file} resolves outside the target directory — refusing to edit`);
  const content = exists ? readFileSync(file, "utf8") : "";
  const lines = content.split(/\r?\n/).map((line) => line.trim());
  const missing = patterns.filter((pattern) => !lines.includes(pattern));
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
