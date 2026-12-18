// lib/agents.js — LESSON 5: SUB-AGENTS.
//
// A sub-agent is a specialist AI the main agent can call for one job
// (plan, review, debug). Each runtime has its own format:
//
//   OpenCode → .opencode/agents/<name>.md  (frontmatter: description, mode)
//   Claude   → .claude/agents/<name>.md    (frontmatter: name, description)
//
// The harness keeps ONE master definition (agents/<name>.md in the
// harness), and `agents add` generates both formats. The same pattern
// as the rules: one source, every runtime.

import { readdirSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter } from "./frontmatter.js";
import { assertValidName, assertInside, warnIfModified, yamlQuote } from "./skills.js";
import { writeSafe, isRealInside } from "./write-safe.js";
import { manifestRecord } from "./manifest.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BUNDLED_DIR = join(ROOT, "agents");

export function listBundledAgents() {
  if (!existsSync(BUNDLED_DIR)) return [];
  return readdirSync(BUNDLED_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => {
      const { data } = parseFrontmatter(readFileSync(join(BUNDLED_DIR, file), "utf8"));
      return { name: file.replace(/\.md$/, ""), description: data.description ?? "" };
    });
}

// B-1 (base-symlink case, same guard as skills.js's
// assertSkillsBaseInside): assertInside(dir, file) cannot see that
// dir ITSELF is a symlink out of the project — base and file then
// resolve outside together and the comparison passes. Prove, before
// the mkdir/write, that each runtime dir really lives in the project.
function assertRuntimeDirInside(targetDir, dir) {
  if (!isRealInside(targetDir, dir)) {
    throw new Error(`Path ${dir} resolves outside ${targetDir}.`);
  }
}

// The exact files addAgent generates — remove compares against
// these to tell an untouched generated agent from a user edit.
export function bundledAgentContents(name) {
  const src = join(BUNDLED_DIR, `${name}.md`);
  if (!existsSync(src)) return null;
  const { data, body } = parseFrontmatter(readFileSync(src, "utf8"));
  const description = data.description ?? name;
  return {
    opencode: `---\ndescription: ${yamlQuote(description)}\nmode: subagent\n---\n\n${body.trim()}\n`,
    claude: `---\nname: ${name}\ndescription: ${yamlQuote(description)}\n---\n\n${body.trim()}\n`,
  };
}

// Install an agent into the project: one master, two runtime files.
export function addAgent(name, targetDir) {
  assertValidName(name, "agent");
  const src = join(BUNDLED_DIR, `${name}.md`);
  assertInside(BUNDLED_DIR, src);
  if (!existsSync(src)) {
    const available = listBundledAgents().map((a) => a.name).join(", ");
    throw new Error(`No bundled agent named "${name}". Available: ${available}`);
  }
  const contents = bundledAgentContents(name);
  const written = [];

  const opencodeDir = join(targetDir, ".opencode", "agents");
  assertRuntimeDirInside(targetDir, opencodeDir);
  mkdirSync(opencodeDir, { recursive: true });
  const opencodeFile = join(opencodeDir, `${name}.md`);
  assertInside(opencodeDir, opencodeFile);
  const opencodeContent = contents.opencode;
  warnIfModified(opencodeFile, opencodeContent);
  writeSafe(opencodeFile, opencodeContent, false, { isGenerated: (old) => old === opencodeContent });
  written.push(opencodeFile);

  const claudeDir = join(targetDir, ".claude", "agents");
  assertRuntimeDirInside(targetDir, claudeDir);
  mkdirSync(claudeDir, { recursive: true });
  const claudeFile = join(claudeDir, `${name}.md`);
  assertInside(claudeDir, claudeFile);
  const claudeContent = contents.claude;
  warnIfModified(claudeFile, claudeContent);
  writeSafe(claudeFile, claudeContent, false, { isGenerated: (old) => old === claudeContent });
  written.push(claudeFile);
  manifestRecord(targetDir, [
    [`.opencode/agents/${name}.md`, opencodeContent],
    [`.claude/agents/${name}.md`, claudeContent],
  ]);

  return { written };
}
