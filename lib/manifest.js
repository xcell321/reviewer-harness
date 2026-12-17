// lib/manifest.js — ownership manifest: path -> sha256 of content
// the harness last wrote there. Ownership must not depend on
// matching CURRENT generated content (older versions differ), but
// a hash mismatch with no legacy marker means the user replaced
// the file — theirs, never deleted. Legacy installs have no
// manifest; callers fall back to structural markers, then record.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { writeSafe } from "./write-safe.js";

export const MANIFEST_FILE = ".harness-manifest.json";
export const hashContent = (c) => createHash("sha256").update(c).digest("hex");

export function loadManifest(targetDir) {
  try {
    const data = JSON.parse(readFileSync(join(targetDir, MANIFEST_FILE), "utf8"));
    return new Map(Object.entries(data.files ?? {}));
  } catch { return new Map(); }
}
export function saveManifest(targetDir, files) {
  const obj = Object.fromEntries([...files.entries()].sort());
  writeSafe(join(targetDir, MANIFEST_FILE),
    JSON.stringify({ version: 1, files: obj }, null, 2) + "\n");
}
export function manifestHas(targetDir, rel) {
  return existsSync(join(targetDir, MANIFEST_FILE)) && loadManifest(targetDir).has(rel);
}
export function manifestRecord(targetDir, entries) {
  const files = loadManifest(targetDir);
  for (const [rel, content] of entries) files.set(rel, hashContent(content));
  saveManifest(targetDir, files);
}
export function manifestForget(targetDir, pred) {
  if (!existsSync(join(targetDir, MANIFEST_FILE))) return;
  saveManifest(targetDir, new Map([...loadManifest(targetDir)].filter(([f]) => !pred(f))));
}
