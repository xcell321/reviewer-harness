// lib/protected-check.js — enforceability for protected files:
// generated instruction files must match the manifest hash the
// harness last wrote. A hand-edit fails `npm run check` instead of
// relying on the model obeying the prompt. Files with no manifest
// entry (legacy/user-owned) are not judged. CRLF checkouts
// (Windows autocrlf) hash as LF — line endings are not a hand-edit.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadManifest, hashContent } from "./manifest.js";

export const PROTECTED_FILES = [
  "CLAUDE.md",
  "GEMINI.md",
  ".clinerules",
  ".opencode/instructions.md",
];

export function protectedMismatches(root) {
  const manifest = loadManifest(root);
  const bad = [];
  for (const rel of PROTECTED_FILES) {
    const expected = manifest.get(rel);
    if (!expected) continue;
    const file = join(root, rel);
    if (!existsSync(file) || hashContent(readFileSync(file, "utf8").replace(/\r\n/g, "\n")) !== expected)
      bad.push(rel);
  }
  return bad;
}
