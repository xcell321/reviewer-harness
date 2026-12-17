// lib/adapters/cline.js — ADAPTER for Cline.
//
// Cline reads .clinerules in the project root and discovers
// workspace skills in .cline/skills/<name>/SKILL.md (its official
// docs list .cline/skills as recommended, plus .clinerules/skills
// and .claude/skills — not the shared .agents/skills), loading
// bodies on demand. So .clinerules stays small — header, problem,
// bulleted rules, name-only skill index (feat/lazy-cline).

import { renderInstructions as renderShared } from "./render.js";

export function targetFile() {
  return ".clinerules";
}

export function skillBundleDir() {
  return ".cline/skills";
}

export function renderInstructions(config) {
  return renderShared(config, {
    numbered: false,
    lazySkills: true,
    skillDir: ".cline/skills",
  });
}
