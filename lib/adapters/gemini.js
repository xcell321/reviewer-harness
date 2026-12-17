// lib/adapters/gemini.js — ADAPTER for Gemini CLI.
//
// Gemini CLI reads GEMINI.md in the project root and discovers
// workspace skills in .agents/skills/<name>/SKILL.md (the shared
// bundle dir, also used by freebuff/antigravity/opencode), loading
// bodies on demand. So GEMINI.md stays small — header, problem,
// bulleted rules, name-only skill index (feat/lazy-gemini).

import { renderInstructions as renderShared } from "./render.js";

export function targetFile() {
  return "GEMINI.md";
}

export function skillBundleDir() {
  return ".agents/skills";
}

export function renderInstructions(config) {
  return renderShared(config, {
    numbered: false,
    lazySkills: true,
    skillDir: ".agents/skills",
  });
}
