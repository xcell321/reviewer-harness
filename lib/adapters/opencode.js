// lib/adapters/opencode.js — ADAPTER for OpenCode.
//
// OpenCode does NOT auto-load .opencode/instructions.md (verified on
// OpenCode 1.19.6): it loads only when opencode.json lists it under
// "instructions". sync() creates that file when none exists, and
// never edits an existing opencode.json/.jsonc or AGENTS.md.
// Skills load on demand from the shared .agents/skills bundle dir,
// so instructions.md stays lean: rules + name-only index.

import { renderInstructions as renderShared } from "./render.js";

export function targetFile() {
  return ".opencode/instructions.md";
}

export function skillBundleDir() {
  return ".agents/skills";
}

export function renderInstructions(config) {
  return renderShared(config, {
    numbered: true,
    lazySkills: true,
    skillDir: ".agents/skills",
  });
}
