import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const notice = readFileSync(join(repoRoot, "NOTICE.md"), "utf8");
const pkg = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));

// NOTICE.md lists every shipped file whose adapted material is NOT
// covered by the package MIT license (CC BY-SA 4.0 / CC BY 4.0 sources).
// Each listed skill must keep its notice line pointing at NOTICE.md, so
// the carve-out cannot silently disappear from a skill while NOTICE.md
// still claims it. Paths are parsed from NOTICE.md itself: adding a
// skill there without its notice line fails this test.
const adaptedNotice = notice.split("## Mentions only")[0];
const listedSkills = [
  ...new Set(
    [...adaptedNotice.matchAll(/`(skills\/[^`]+\/SKILL\.md)`/g)].map((m) => m[1]),
  ),
];
const listedPaths = new Set(
  [...notice.matchAll(/`((?:skills|\.[a-z]+)\/[^`]+\.md)`/g)].map((m) => m[1]),
);

test("NOTICE.md ships in the npm package", () => {
  assert.ok(
    (pkg.files ?? []).includes("NOTICE.md"),
    'package.json "files" must include "NOTICE.md"',
  );
  assert.ok(listedSkills.length > 0, "NOTICE.md must list adapted skills");
});

test("every skill listed in NOTICE.md keeps its notice line", () => {
  for (const rel of listedSkills) {
    const abs = join(repoRoot, rel);
    assert.ok(existsSync(abs), `NOTICE.md lists missing file ${rel}`);
    const text = readFileSync(abs, "utf8");
    assert.ok(
      text.includes("see NOTICE.md"),
      `${rel} lost its notice line (must contain "see NOTICE.md")`,
    );
    assert.ok(
      text.includes("not covered by this package's MIT license"),
      `${rel} notice line must state the adapted material is not covered by this package's MIT license`,
    );
  }
});

test("shipped skills carry no unresolved-conflict license wording", () => {
  for (const rel of listedSkills) {
    const text = readFileSync(join(repoRoot, rel), "utf8");
    assert.ok(
      !/unresolved conflict|conflict is unresolved|conflict noted/i.test(text),
      `${rel} must use the plain stricter OWASP notice, not conflict wording`,
    );
  }
});

test("every skills/ file naming a CC source is listed in NOTICE.md", () => {
  const named = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const abs = join(dir, e.name);
      if (e.isDirectory()) walk(abs);
      else if (e.name.endsWith(".md")) {
        const text = readFileSync(abs, "utf8");
        if (/nodebestpractices|system-design-primer|OWASP/.test(text))
          named.push(abs.slice(repoRoot.length + 1).split("\\").join("/"));
      }
    }
  };
  walk(join(repoRoot, "skills"));
  assert.ok(named.length > 0, "expected files naming the CC sources");
  for (const rel of named)
    assert.ok(listedPaths.has(rel), `${rel} names a CC source but is not listed in NOTICE.md`);
});

test("every references/ file listed in NOTICE.md exists", () => {
  const refs = [...listedPaths].filter((p) => p.includes("/references/"));
  assert.ok(refs.length > 0, "NOTICE.md must list references/ files");
  for (const rel of refs)
    assert.ok(existsSync(join(repoRoot, rel)), `NOTICE.md lists missing references file ${rel}`);
});

test("files listed in two NOTICE source sections have a combined statement", () => {
  // Source sections are the "## <source> — CC ..." headings. A file
  // listed under two or more of them combines material under different
  // licenses, so NOTICE.md must say so and name the license the file
  // as a whole is distributed under.
  const sections = notice.split(/^## /m).slice(1)
    .filter((s) => /^.*— CC /.test(s));
  assert.ok(sections.length >= 2, "NOTICE.md must have CC source sections");
  const counts = new Map();
  for (const section of sections) {
    const files = new Set(
      [...section.matchAll(/`(skills\/[^`]+\.md)`/g)].map((m) => m[1]),
    );
    for (const f of files) counts.set(f, (counts.get(f) ?? 0) + 1);
  }
  const combined = [...counts].filter(([, n]) => n >= 2).map(([f]) => f);
  assert.ok(combined.length > 0, "expected files in two source sections");
  const lines = notice.split("\n");
  for (const f of combined)
    assert.ok(
      lines.some((l) =>
        l.includes(`\`${f}\``) &&
        l.includes("combines material from") &&
        l.includes("as a whole is distributed under CC BY-SA 4.0")),
      `${f} is listed in two source sections but has no combined statement in NOTICE.md`,
    );
});
