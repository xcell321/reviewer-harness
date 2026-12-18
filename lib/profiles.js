// lib/profiles.js — skill profiles for `reviewer init --profile <name>`.
// A profile is only a starting set: skills add/remove still work after.
// `full` (the default) installs every bundled skill, as before.
const MINIMAL = ["safe-editing","no-hallucination","verify_before_done","debug-first","refactor","instruction_registers"];
export const PROFILES = {
  minimal: MINIMAL,
  web: [...MINIMAL,"clone","design-taste-frontend","frontend-performance","motion-design","motion-entrance","motion-hover","motion-scroll","motion-widgets","nextjs-principles","ui-ux-pro-max","ux-edge-states","vengeance-ui","playwright-cli","api-design","api-security","owasp-top10"],
  backend: [...MINIMAL,"api-design","api-security","owasp-top10","nodejs-quality","php-principles","system-design","database-migration","mongodb-principles","mysql-principles","sqlite-principles","prisma-drizzle-orm","supabase-principles"],
  full: null, // null = every bundled skill
};
export function profileSkills(name, bundled) {
  if (!name || name === "full") return bundled;
  const set = PROFILES[name];
  if (!set) throw new Error(`Unknown profile "${name}" — use minimal, web, backend, or full.`);
  const known = new Set(bundled.map((s) => s.name));
  return bundled.filter((s) => set.includes(s.name) && known.has(s.name));
}
