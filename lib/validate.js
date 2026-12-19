// lib/validate.js — LESSON 3: GUARDRAILS DEEP DIVE.
import { readFileSync } from "node:fs";
import { renderInstructions, INSTRUCTION_BUDGET } from "./adapters/render.js";
//
// Validation is the harness's security guard: it inspects the master
// spec BEFORE anything is synced. Two jobs:
//
//   1. QUALITY — no empty rules, no duplicates, a problem statement
//      must exist. A broken spec must never become instructions.
//   2. SECRET SCANNING — the config gets synced into instruction files
//      that are usually committed to Git. If an API key slips into
//      the rules, it leaks everywhere. Catch it before that happens.
//
// The sync engine itself calls this — with errors present, no sync.

// Patterns for common secrets. Not exhaustive (no scanner is perfect),
// but these catch the usual accidents.
const SECRET_PATTERNS = [
  { name: "OpenAI/Anthropic-style key", re: /sk-(ant-)?[A-Za-z0-9_-]{16,}/ },
  { name: "GitHub token", re: /gh[pousr]_[A-Za-z0-9]{20,}/ },
  { name: "GitHub fine-grained token", re: /github_pat_[A-Za-z0-9_]{20,}/ },
  { name: "AWS access key", re: /AKIA[0-9A-Z]{16}/ },
  { name: "Slack token", re: /xox[baprs]-[A-Za-z0-9-]{10,}/ },
  { name: "Private key block", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "JWT", re: /eyJ[\w-]+\.[\w-]+\.[\w-]+/ },
  { name: "npm token", re: /npm_[A-Za-z0-9]{20,}/ },
  // GitLab personal access token: "glpat-" + 20+ token chars.
  { name: "GitLab personal access token", re: /\bglpat-[A-Za-z0-9_-]{20,}/ },
  // Hugging Face token: "hf_" + 30+ letters/digits.
  { name: "Hugging Face token", re: /\bhf_[A-Za-z0-9]{30,}/ },
  // Google OAuth access token: "ya29." + 40+ base64url chars.
  { name: "Google OAuth access token", re: /\bya29\.[A-Za-z0-9_-]{40,}/ },
  // B-1 (audit 2026-11-24): formats the original list missed — each
  // planted format passed validate and synced verbatim into CLAUDE.md.
  // Stripe secret keys use sk_live_/sk_test_ (underscore, not the
  // hyphen the OpenAI pattern above requires). The publishable
  // pk_live_/pk_test_ keys are public by design and are NOT matched.
  // R2-N3 (re-audit 2026-11-24): the four fixed-format prefix patterns
  // below are case-insensitive — a pasted key with mangled casing
  // (SK_LIVE_…, sg.…) is the same leak. Their shapes are so rigid
  // (fixed prefix + exact/long base64url runs) that /i adds no
  // false positives on the probe set (git SHAs, publishable keys,
  // URLs, data URIs, checksums, keyword prose).
  { name: "Stripe secret key", re: /\bsk_(?:live|test)_[A-Za-z0-9]{16,}/i },
  // Google API keys: literal "AIza" + exactly 35 base64url chars.
  { name: "Google API key", re: /\bAIza[A-Za-z0-9_-]{35}(?![A-Za-z0-9_-])/i },
  // SendGrid API keys: "SG." + 22 chars + "." + 43 chars.
  {
    name: "SendGrid API key",
    re: /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}(?![A-Za-z0-9_-])/i,
  },
  // Supabase personal access tokens: "sbp_" + token chars.
  { name: "Supabase access token", re: /\bsbp_[A-Za-z0-9_-]{20,}/i },
  {
    name: "Bearer token",
    re: /\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9._~+/=-]{12,}/i,
  },
  {
    // A 40+ char base64-shaped value (the AWS secret access key shape;
    // a bare 40-char hex credential is the same shape in hex) — but
    // ONLY in a secret-labelled context: a keyword, then a gap, then
    // the value. Keywords admit every spelling of the compound names
    // (R2-N2): "api key" / "access key" / "secret key" with a space,
    // underscore, or hyphen between the words, and multi-word forms
    // ("secret access key"). There is deliberately no \b after the
    // keyword: it may sit inside a longer identifier as one segment
    // ("aws_secret_access_key is …"), which the gap then crosses.
    // The gap is letters/spaces plus the identifier characters "_" and
    // "-" only — that is the false-positive guard: a bare git SHA in
    // ordinary prose ("commit 3a3dbf… on main") has no secret keyword
    // before it, and a URL/path value cannot be reached across the gap
    // because "/", ":", and "." are not in the gap charset.
    // R2-N4: the gap bound is 80, not 25 — the re-audit's long label
    // ("The secret access key for the production database server is …")
    // needs 50; 80 catches it while every false-positive probe (SHA,
    // URL, data URI, checksum, keyword prose with no value) still
    // passes, because none of them put a 40-char value within a
    // punctuation-free gap after a keyword.
    name: "Secret-labelled 40-character credential",
    re: /(?:secret[_\- ]access[_\- ]key|api[_\- ]?key|access[_\- ]?key|secret[_\- ]?key|secret|credential|token|password)[A-Za-z _-]{0,80}?[A-Za-z0-9/+]{40,}(?![A-Za-z0-9/+])/i,
  },
  {
    name: "Credential-bearing database URL",
    re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|rediss|amqp):\/\/[^\s/:@]+:[^\s/@]+@/,
  },
  {
    // The value charset includes the punctuation real passwords use
    // (@!#%$&*+) — without it, `password = "Tr0ub!e@home#42"` slipped
    // past the scanner entirely.
    // W-1 (audit 2026-11-24): two evasions fixed here — (a) an optional
    // quote between keyword and separator, so a JSON-quoted key
    // ({"api_key": "…"}) matches; (b) "/" and "=" in the value charset,
    // so base64 values whose specials appear early (api_key = "QUJD/…",
    // the normal AWS-secret shape) reach the {12,} floor instead of
    // stopping at the first slash.
    // R2-N1/R2-N2 (re-audit 2026-11-24): the keyword is matched as a
    // SEGMENT of the identifier, not as the whole identifier: after the
    // keyword, further "_segment"/"-segment" parts may follow before
    // the separator, so the canonical compound names match —
    // AWS_SECRET_ACCESS_KEY=…, {"aws_secret_access_key": "…"},
    // {"secret-key": "…"} (keyword segment first, "-key" after it).
    // The keyword itself admits space spellings ("api key = …"), and
    // "access key" joins the list. This stays precise because the
    // separator and a 12+ char credential-shaped value must still
    // follow: keyword prose with no assignment ("the access key is
    // stored in the vault") never matches.
    name: "Generic secret assignment",
    re: /(api[_\- ]?key|access[_\- ]?key|secret[_\- ]?key|secret|password|passwd|token)(?:[_\-][A-Za-z0-9]+)*["']?\s*[:=]\s*["']?[A-Za-z0-9_\-.@!#%$&*+/=]{12,}/i,
  },
];

// Show only the first 4 characters — a report must never leak the
// secret it just found.
function redact(text) {
  return text.length <= 4 ? "••••" : text.slice(0, 4) + "••••";
}

export function isValidName(name) {
  return typeof name === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(name);
}

export function scanSecrets(label, text, errors) {
  if (typeof text !== "string") return;
  for (const { name, re } of SECRET_PATTERNS) {
    const m = text.match(re);
    if (m) {
      errors.push(
        `Possible secret (${name}) in ${label}: "${redact(m[0])}" — ` +
          `remove it from the config! It would be synced into every instruction file and leaked into Git.`
      );
    }
  }
}

// --- Bundled-skill template gate (reviewer-harness roadmap, Phase 2) ---
//
// The config validator above guards what a USER writes. This gate guards
// what the HARNESS SHIPS: every bundled skill must follow the house
// template (templates/skill-template.md) — name, description, a per-skill
// SemVer, and the seven required sections — so a non-compliant skill
// fails CI the same way a wrong skill count does. It applies ONLY to the
// bundled store; user project skills are never forced into the template.

export const REQUIRED_SKILL_SECTIONS = [
  "Purpose",
  "When to use",
  "Rules",
  "Validation gate",
  "Examples",
  "Sources",
  "Changelog",
];

const SKILL_VERSION_RE = /^\d+\.\d+\.\d+$/;
// Kebab/snake ids with at least one separator — the shape of a skill id
// ("api-security", "instruction_registers"), not of a CSS property value
// used as a bare word or a slash command (those carry "/", ".", "#", …).
const SKILL_ID_SHAPE = /^[a-z][a-z0-9]*(?:[-_][a-z0-9]+)+$/;

function skillHeadings(body) {
  // [{ level, text, line }] for every ATX heading, in order — `line`
  // is the heading's 0-based line index in the body.
  const out = [];
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(#{2,4})\s+(.+?)\s*$/);
    if (m) out.push({ level: m[1].length, text: m[2], line: i });
  }
  return out;
}

function sectionText(body, title) {
  // The text under the heading named `title`, up to the next heading of
  // the same or higher level. Null when the section is absent.
  const lines = body.split("\n");
  let start = -1;
  let level = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(#{2,4})\s+(.+?)\s*$/);
    if (m && m[2] === title) {
      start = i + 1;
      level = m[1].length;
      break;
    }
  }
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start; i < lines.length; i++) {
    const m = lines[i].match(/^(#{2,4})\s+/);
    if (m && m[1].length <= level) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join("\n");
}

export function validateSkillTemplate(skill, { roster = [] } = {}) {
  const errors = [];
  const label = skill?.name ? `Skill "${skill.name}"` : "A bundled skill";

  if (!skill?.name)
    errors.push(`${label} has no "name" in its frontmatter.`);
  if (!skill?.description || !String(skill.description).trim())
    errors.push(
      `${label} has no "description" in its frontmatter — the description is how an agent decides to load the skill.`
    );

  // --- Per-skill version: present, SemVer-shaped ---
  if (skill?.version === undefined || skill?.version === null || skill?.version === "")
    errors.push(
      `${label} has no "version" in its frontmatter — bundled skills carry a per-skill SemVer (see templates/skill-template.md).`
    );
  else if (!SKILL_VERSION_RE.test(String(skill.version)))
    errors.push(
      `${label} has version "${skill.version}" — not SemVer. Expected MAJOR.MINOR.PATCH (e.g. 1.0.0).`
    );

  // --- Owner agent: present (metadata gate, Dec 2026) ---
  // Nothing reads ownerAgent at runtime yet; the gate exists so the
  // metadata cannot drift back to 12/43 filled. Keep it minimal: one
  // non-empty string, no roster of allowed values.
  if (!skill?.ownerAgent || !String(skill.ownerAgent).trim())
    errors.push(
      `${label} has no "ownerAgent" in its frontmatter — every bundled skill names its owner agent (see templates/skill-template.md).`
    );

  // --- Required sections, as headings, with non-empty bodies ---
  // Presence alone is not enough: a required section with no content
  // before the next required section is a heading-shaped hole, and
  // fails too. A section's span runs until the next required-section
  // heading (or end of body): real skills put a section's substance
  // under same-level numbered subsections (e.g. "Rules" followed by
  // "## 0. Identity", "## 1. Intent", …), so stopping at the next
  // same-level heading would condemn the real store. Heading lines
  // themselves never count as content.
  const body = typeof skill?.body === "string" ? skill.body : "";
  const headingObjs = skillHeadings(body);
  const bodyLines = body.split("\n");
  const sectionStart = REQUIRED_SKILL_SECTIONS.map((section) => {
    const idx = headingObjs.findIndex(
      (h) => h.text === section || h.text.startsWith(`${section} `) || h.text.startsWith(`${section}:`)
    );
    return idx === -1 ? -1 : headingObjs[idx].line;
  });
  REQUIRED_SKILL_SECTIONS.forEach((section, i) => {
    if (sectionStart[i] === -1) {
      errors.push(
        `${label} is missing the required "${section}" section (house template: templates/skill-template.md).`
      );
      return;
    }
    const later = sectionStart.filter((l) => l > sectionStart[i]);
    const end = later.length ? Math.min(...later) : bodyLines.length;
    let hasContent = false;
    for (let ln = sectionStart[i] + 1; ln < end; ln++) {
      if (/^(#{1,4})\s+/.test(bodyLines[ln])) continue;
      if (bodyLines[ln].trim()) {
        hasContent = true;
        break;
      }
    }
    if (!hasContent)
      errors.push(
        `${label} has an empty "${section}" section — a required section must contain guidance, not just its heading (house template: templates/skill-template.md).`
      );
  });

  // --- Cross-references resolve ---
  // Deliberately narrow (false positives are worse than misses): only
  // backticked, skill-id-shaped tokens inside "When to use" — the one
  // section whose job is naming neighboring skills — must resolve to the
  // bundled roster. Rules bodies legitimately backtick guideline ids,
  // tool names, and provenance ids of merged-away skills; those are not
  // cross-references and are never scanned.
  const whenToUse = sectionText(body, "When to use");
  if (whenToUse !== null) {
    const known = new Set(roster);
    for (const m of whenToUse.matchAll(/`([^`\n]+)`/g)) {
      const token = m[1];
      if (SKILL_ID_SHAPE.test(token) && !known.has(token))
        errors.push(
          `${label} cross-references \`${token}\` in "When to use", but no bundled skill has that name — fix the reference or the roster.`
        );
    }
  }

  return errors;
}

export function validateBundledSkills(skills) {
  const roster = (skills ?? []).map((s) => s?.name).filter(Boolean);
  const errors = [];
  // Duplicate names: a skill's identity is its name, so two bundled
  // skills sharing one silently shadow each other everywhere the
  // store is consumed. Fail the gate instead.
  const seenNames = new Set();
  for (const s of skills ?? []) {
    if (!s?.name) continue;
    if (seenNames.has(s.name))
      errors.push(
        `Duplicate bundled skill name "${s.name}" — skill names must be unique in the bundled store.`
      );
    seenNames.add(s.name);
  }
  for (const s of skills ?? []) errors.push(...validateSkillTemplate(s, { roster }));
  return { errors, ok: errors.length === 0 };
}

// Instruction-file budget guard: rendered files are capped at
// INSTRUCTION_BUDGET bytes; past it, skill triggers silently drop to
// name-only. Warn (never error) once the render is within 5% of the
// cap, so a slightly longer rule fails loudly here instead of
// quietly degrading every instruction file. Needs a render-ready
// config (skillIndex attached, see prepareRenderConfig in sync.js);
// without one there is nothing truthful to measure.
export function instructionBudgetWarning(config) {
  if (!Array.isArray(config?.skillIndex)) return null;
  const out = renderInstructions(config, {
    numbered: true,
    lazySkills: true,
    skillDir: ".claude/skills",
  });
  const bytes = Buffer.byteLength(out);
  if (bytes < INSTRUCTION_BUDGET * 0.95) return null;
  return (
    `Rendered instruction file is ${bytes} bytes, within 5% of the ` +
    `${INSTRUCTION_BUDGET}-byte budget (${INSTRUCTION_BUDGET - bytes} bytes headroom) — ` +
    `a longer rule will drop skill triggers to name-only.`
  );
}

export function validateConfig(config, { knownRuntimes = [] } = {}) {
  const errors = [];
  const warnings = [];

  // --- Name ---
  if (typeof config.name !== "string")
    errors.push(`The config "name" must be a string — the harness cannot be identified.`);
  else if (!config.name.trim())
    errors.push(`The config has no "name" — the harness cannot be identified.`);

  // --- Problem statement ---
  if (config.problem !== undefined && typeof config.problem !== "string")
    errors.push(`The config "problem" must be a string.`);
  else if (!config.problem || !String(config.problem).trim())
    warnings.push(
      `No "problem" statement — the AI will know the rules, but not why they exist.`
    );

  // --- Rules: quality ---
  if (!Array.isArray(config.rules) || config.rules.length === 0) {
    errors.push(`No rules — a harness without rules has no guardrails.`);
  } else {
    const seen = new Map();
    config.rules.forEach((rule, i) => {
      const label = `rule #${i + 1}`;
      if (typeof rule !== "string" || !rule.trim()) {
        errors.push(`Rule #${i + 1} is empty — remove it or write it.`);
        return;
      }
      const key = rule.trim().toLowerCase();
      if (seen.has(key))
        errors.push(`Rule #${i + 1} duplicates rule #${seen.get(key) + 1}.`);
      else seen.set(key, i);
      if (rule.length > 300)
        warnings.push(`Rule #${i + 1} is very long (${rule.length} chars) — consider splitting it.`);
      scanSecrets(label, rule, errors);
    });
  }

  // --- Skills: duplicates, entry types, name allowlist ---
  if (Array.isArray(config.skills)) {
    const seen = new Set();
    for (const s of config.skills) {
      if (typeof s !== "string") {
        errors.push(`Skill entry ${JSON.stringify(s)} is not a string — skills must be strings.`);
        continue;
      }
      if (!isValidName(s)) {
        errors.push(`Skill name "${s}" is not valid — names must match /^[A-Za-z0-9][A-Za-z0-9_-]*$/ (no "/", "\\", or "..").`);
        continue;
      }
      if (seen.has(s)) errors.push(`Skill "${s}" appears twice in the config.`);
      seen.add(s);
    }
  }

  // --- Runtimes: duplicates, entry types, unknown ---
  if (Array.isArray(config.runtimes)) {
    const seen = new Set();
    for (const r of config.runtimes) {
      if (typeof r !== "string") {
        errors.push(`Runtime entry ${JSON.stringify(r)} is not a string — runtimes must be strings.`);
        continue;
      }
      if (seen.has(r)) errors.push(`Runtime "${r}" appears twice in the config.`);
      seen.add(r);
      if (knownRuntimes.length && !knownRuntimes.includes(r))
        warnings.push(`Runtime "${r}" has no adapter — sync will skip it.`);
    }
  }

  // --- Version: type + drift vs the installed tool version ---
  if (
    config.version !== undefined &&
    typeof config.version !== "number" &&
    typeof config.version !== "string"
  ) {
    errors.push(`The config "version" must be a number or a string.`);
  } else if (config.version !== undefined) {
    const packageVersion = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
    if (String(config.version) !== String(packageVersion))
      warnings.push(
        `Config version "${config.version}" differs from the installed tool version "${packageVersion}" — the config may be stale.`
      );
  }

  // --- Secrets in other fields ---
  scanSecrets("name", config.name, errors);
  scanSecrets("problem", config.problem, errors);

  // --- Instruction-file budget (warning only) ---
  const budgetWarning = instructionBudgetWarning(config);
  if (budgetWarning) warnings.push(budgetWarning);

  return { errors, warnings, ok: errors.length === 0 };
}
