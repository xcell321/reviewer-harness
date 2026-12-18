// lib/triggers.js — short trigger phrases for the lazy skill index.
// One line per skill in instruction files: name + when to reach for
// it, kept tiny so the whole file stays under the 3 KB budget.
// Unknown/custom skills fall back to a trimmed description.
export const SKILL_TRIGGERS = {
  "safe-editing": "surgical edits",
  "no-hallucination": "verify APIs exist",
  "debug-first": "root-cause bugs",
  "explain-bisaya": "Bisaya explain",
  clone: "clone site design",
  rea: "reverse-engineer",
  "api-security": "endpoint security",
  "ux-edge-states": "UX edge states",
  "owasp-top10": "OWASP check",
  "motion-design": "GSAP animation",
  "motion-entrance": "entrance motion",
  "motion-hover": "hover motion",
  "motion-scroll": "scroll motion",
  "motion-widgets": "widget motion",
  "frontend-performance": "frontend speed",
  "flutter-principles": "Flutter apps",
  "nextjs-principles": "Next.js apps",
  "system-design": "system design",
  "nodejs-quality": "Node backend",
  "audit-team": "parallel audit",
  "bug-hunt": "hunt bugs",
  "ub-mode": "Clean Code",
  refactor: "reorganize code",
  "design-taste-frontend": "frontend taste",
  "ui-ux-pro-max": "UI/UX audit",
  "vengeance-ui": "animated UI",
  brainstorming: "clarify first",
  "writing-plans": "write plans",
  "memory-inferred-edges": "memory links",
  "fix-team": "parallel fixes",
  verify_before_done: "verify done",
  instruction_registers: "name registers",
  "playwright-cli": "browser tests",
  "database-migration": "DB migrations",
  "elasticsearch-patterns": "Elasticsearch",
  "firebase-principles": "Firebase",
  "mongodb-principles": "MongoDB",
  "mysql-principles": "MySQL",
  "prisma-drizzle-orm": "Prisma/Drizzle",
  "sqlite-principles": "SQLite",
  "supabase-principles": "Supabase",
  "php-principles": "PHP",
  "api-design": "REST APIs",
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
