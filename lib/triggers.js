// lib/triggers.js — short trigger phrases for the lazy skill index.
// One line per skill in instruction files: name + when to reach for
// it, kept tiny so the whole file stays under the 3 KB budget.
// Unknown/custom skills fall back to a trimmed description.
export const SKILL_TRIGGERS = {
  "safe-editing": "when editing code",
  "no-hallucination": "when API unsure",
  "debug-first": "when fixing a bug",
  "explain-bisaya": "when Bisaya asked",
  clone: "when cloning design",
  rea: "when reverse-engineering",
  "api-security": "when endpoints reviewed",
  "ux-edge-states": "when UI states designed",
  "owasp-top10": "when security checking",
  "motion-design": "when GSAP animating",
  "motion-entrance": "when entrance animating",
  "motion-hover": "when hover animating",
  "motion-scroll": "when scroll animating",
  "motion-widgets": "when widget animating",
  "frontend-performance": "when frontend slow",
  "flutter-principles": "when building Flutter",
  "nextjs-principles": "when building Next.js",
  "system-design": "when designing systems",
  "nodejs-quality": "when Node backend",
  "audit-team": "when auditing codebase",
  "bug-hunt": "when hunting bugs",
  "ub-mode": "when Clean Code wanted",
  refactor: "when reorganizing code",
  "design-taste-frontend": "when designing frontend",
  "ui-ux-pro-max": "when UI/UX auditing",
  "vengeance-ui": "when Vengeance UI used",
  brainstorming: "when clarifying ideas",
  "writing-plans": "when writing plans",
  "memory-inferred-edges": "when linking memory",
  "fix-team": "when fixing findings",
  verify_before_done: "before claiming done",
  instruction_registers: "when naming mode",
  "playwright-cli": "when browser testing",
  "database-migration": "when DB migrating",
  "elasticsearch-patterns": "when Elasticsearch used",
  "firebase-principles": "when Firebase used",
  "mongodb-principles": "when MongoDB used",
  "mysql-principles": "when MySQL used",
  "prisma-drizzle-orm": "when Prisma/Drizzle",
  "sqlite-principles": "when SQLite used",
  "supabase-principles": "when Supabase used",
  "php-principles": "when writing PHP",
  "api-design": "when designing APIs",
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
