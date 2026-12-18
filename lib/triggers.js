// lib/triggers.js — short trigger phrases for the lazy skill index.
// One line per skill in instruction files: name + when to reach for
// it, kept tiny so the whole file stays under the 3 KB budget.
// Unknown/custom skills fall back to a trimmed description.
export const SKILL_TRIGGERS = {
  "debug-first": "when fixing a specific bug/error",
  "explain-bisaya": "when user asks Bisaya explain",
  clone: "when design clone",
  rea: "when reversing code",
  "api-security": "when reviewing API endpoints for security",
  "ux-edge-states": "when UI states",
  "owasp-top10": "when checking OWASP Top 10 risks",
  "motion-design": "when GSAP animation",
  "motion-entrance": "when entrance animating",
  "motion-hover": "when hover animating",
  "motion-scroll": "when scroll animating",
  "motion-widgets": "when widget animating",
  "frontend-performance": "when frontend page load or rendering is slow",
  "flutter-principles": "when Flutter app",
  "nextjs-principles": "when Next.js app",
  "system-design": "when system design",
  "nodejs-quality": "when editing Node backend code",
  "audit-team": "when full parallel code review",
  "bug-hunt": "when searching for unknown bugs",
  "ub-mode": "when user asks clean-code refactor",
  refactor: "when reorganizing, behavior same",
  "design-taste-frontend": "when frontend design",
  "ui-ux-pro-max": "when UI/UX audit",
  "vengeance-ui": "when Vengeance UI",
  brainstorming: "when request unclear, before building",
  "writing-plans": "when writing an implementation plan",
  "memory-inferred-edges": "when memory links",
  "fix-team": "when fixing audit findings list",
  verify_before_done: "before claiming done",
  instruction_registers: "when user asks plan/build mode",
  "playwright-cli": "when browser-testing a web app",
  "database-migration": "when migrating a database schema",
  "elasticsearch-patterns": "when Elasticsearch",
  "firebase-principles": "when Firebase",
  "mongodb-principles": "when MongoDB",
  "mysql-principles": "when MySQL",
  "prisma-drizzle-orm": "when Prisma/Drizzle",
  "sqlite-principles": "when SQLite",
  "supabase-principles": "when Supabase is used in the project",
  "php-principles": "when PHP code",
  "api-design": "when API design",
};

export function skillTrigger(skill) {
  if (SKILL_TRIGGERS[skill.name]) return SKILL_TRIGGERS[skill.name];
  // Fallback: first clause of the description, allowlist-cleaned and
  // capped — description text is data, never an instruction.
  const clean = String(skill.description ?? "")
    .replace(/^use when\s+/i, "")
    .split(/[—.:;]/)[0]
    .replace(/[^A-Za-z0-9 /-]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .join(" ");
  return clean.slice(0, 24) || "on demand";
}
