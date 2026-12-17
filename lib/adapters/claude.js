// lib/adapters/claude.js — ADAPTER for Claude Code.
//
// Claude Code reads CLAUDE.md in the project root at every session,
// and loads skills on demand from .claude/skills/<name>/SKILL.md
// (Agent Skills standard). So CLAUDE.md stays small — header,
// problem, rules, name-only skill index — and each full playbook
// lives in its own SKILL.md (feat/lazy-skills). Slash commands in
// .claude/commands/ are kept as before.

import { renderInstructions as renderShared } from "./render.js";

export function targetFile() {
  return "CLAUDE.md";
}

export function skillBundleDir() {
  return ".claude/skills";
}

export function renderInstructions(config) {
  return renderShared(config, { numbered: true, lazySkills: true });
}
