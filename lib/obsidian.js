// lib/obsidian.js — link a project's memory/ into an Obsidian vault.
//
// `reviewer init --obsidian <vault>` makes memory/ a junction
// (Windows) / symlink (POSIX) to <vault>/<project-name>/. Agents keep
// writing memory/ notes exactly as before; the notes physically live
// in the vault, so Obsidian shows them with no copy or sync step.
// Each project gets its own vault folder, named after the project,
// so projects sharing one vault never mix notes.

import {
  cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readlinkSync,
  realpathSync, rmSync, statSync, symlinkSync,
} from "node:fs";
import { basename, isAbsolute, join, resolve } from "node:path";

// A vault folder name from the project name: path separators and
// other filesystem-hostile characters become "-", leading dots are
// stripped (never "." / ".." / a hidden folder), empty falls back.
export function vaultFolderName(projectName, targetDir) {
  const raw = String(projectName || basename(resolve(targetDir)) || "project");
  const clean = raw.replace(/[\\/:*?"<>|]+/g, "-").replace(/^[.-]+/, "").trim();
  return clean && clean !== "." && clean !== ".." ? clean : "project";
}

function samePath(a, b) {
  const norm = (p) => {
    // Windows realpath/readlink of a junction may carry the \\?\
    // long-path prefix and a trailing slash — neither is a
    // different folder.
    const r = resolve(String(p).replace(/^\\\\\?\\/, ""));
    return process.platform === "win32" ? r.toLowerCase() : r;
  };
  return norm(a) === norm(b);
}

// Plan only (dry-run + error checks share this): resolve the vault,
// verify it exists, and say where memory/ would point. Throws with a
// clear message on a missing vault — a typo must never silently
// create a stray folder and call it a vault.
export function planObsidianLink(targetDir, vaultPath, projectName) {
  if (!vaultPath || !String(vaultPath).trim())
    throw new Error("--obsidian needs a vault path, e.g. --obsidian C:\\CAPSTONE\\ProjectBrain");
  const vault = resolve(String(vaultPath));
  if (!existsSync(vault) || !statSync(vault).isDirectory())
    throw new Error(
      `Obsidian vault not found: ${vault} — create/open the vault in Obsidian first, then re-run with its folder path.`
    );
  const folder = vaultFolderName(projectName, targetDir);
  return { vault, folder, vaultProjectDir: join(vault, folder), linkPath: join(resolve(targetDir), "memory") };
}

// Create the link. Existing memory handling, in order:
// - already a link to the same vault folder: no-op (idempotent);
// - a link somewhere else: refuse, never retarget silently;
// - a real folder: copy its contents into the vault folder first
//   (refusing on any name conflict), only then replace it with the
//   link — user notes are moved, never deleted;
// - a plain file named memory: refuse.
export function linkMemoryToVault(targetDir, vaultPath, projectName) {
  const plan = planObsidianLink(targetDir, vaultPath, projectName);
  const { vaultProjectDir, linkPath } = plan;
  mkdirSync(vaultProjectDir, { recursive: true });

  let moved = 0;
  if (existsSync(linkPath) || isLink(linkPath)) {
    const lst = lstatSync(linkPath);
    if (lst.isSymbolicLink()) {
      const current = readlinkSync(linkPath);
      const currentAbs = isAbsolute(current) ? current : resolve(resolve(targetDir), current);
      let real = currentAbs;
      try { real = realpathSync(linkPath); } catch { /* broken link: compare as written */ }
      if (samePath(real, vaultProjectDir) || samePath(currentAbs, vaultProjectDir))
        return { ...plan, linked: false, alreadyLinked: true, moved: 0 };
      throw new Error(
        `memory/ already links to ${currentAbs} — refusing to retarget it. Remove that link yourself first if you really want ${vaultProjectDir}.`
      );
    }
    if (!lst.isDirectory())
      throw new Error(`memory exists and is not a folder (${linkPath}) — refusing to replace it.`);
    // Real folder: move notes into the vault. Conflict = same name
    // already in the vault folder; stop before touching anything.
    const entries = readdirSync(linkPath);
    const conflicts = entries.filter((e) => existsSync(join(vaultProjectDir, e)));
    if (conflicts.length)
      throw new Error(
        `Cannot move memory/ into ${vaultProjectDir}: already there: ${conflicts.join(", ")}. Merge them yourself, then re-run. Nothing was changed.`
      );
    for (const e of entries) {
      cpSync(join(linkPath, e), join(vaultProjectDir, e), { recursive: true, errorOnExist: true, force: false });
      moved++;
    }
    rmSync(linkPath, { recursive: true, force: true });
  }

  symlinkSync(vaultProjectDir, linkPath, process.platform === "win32" ? "junction" : "dir");
  return { ...plan, linked: true, alreadyLinked: false, moved };
}

function isLink(p) {
  try { return lstatSync(p).isSymbolicLink(); } catch { return false; }
}
