// Prepare blank result files for the 13 rule evals in evals/rules/.
// Zero dependencies, calls no model or API: a human runs each prompt
// with and without the harness and fills the result file in.
// Safe to re-run: existing result files are skipped, never overwritten.
// Usage: node scripts/run-evals.mjs [--out <dir>]   (default evals/results)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rulesDir = path.join(root, "evals", "rules");
const templatePath = path.join(root, "evals", "results", "TEMPLATE.md");

const outFlag = process.argv.indexOf("--out");
const outDir = outFlag >= 0 ? path.resolve(process.argv[outFlag + 1]) : path.join(root, "evals", "results");

if (!existsSync(templatePath)) {
  console.error(`run-evals: WARNING fixture missing: ${path.relative(root, templatePath)}`);
  process.exit(1);
}
const template = readFileSync(templatePath, "utf8");

const tasks = readdirSync(rulesDir)
  .filter((f) => /^\d\d-.*\.md$/.test(f))
  .sort();

mkdirSync(outDir, { recursive: true });
let created = 0;
let skipped = 0;
for (const file of tasks) {
  const name = file.replace(/\.md$/, "");
  const fixture = path.join(rulesDir, file);
  if (!existsSync(fixture)) {
    console.error(`run-evals: WARNING fixture missing: evals/rules/${file} (not created)`);
    continue;
  }
  const text = readFileSync(fixture, "utf8");
  const prompt = (text.match(/^Task:\s*(.+)$/m) || [])[1] || "(see fixture)";
  console.log(`\n${name}\n  prompt:  ${prompt}\n  fixture: evals/rules/${file}`);
  const dest = path.join(outDir, `${name}.md`);
  if (existsSync(dest)) {
    skipped++;
    console.log(`  result:  ${path.relative(root, dest)} exists, skipped`);
    continue;
  }
  const body = template
    .replace("YYYY-MM-DD — <tool/model>", `${name} — <tool/model>`)
    .replaceAll("add-endpoint", name);
  writeFileSync(dest, body, { flag: "wx" });
  created++;
  console.log(`  result:  created ${path.relative(root, dest)}`);
}
console.log(`\nrun-evals: ${tasks.length} tasks, created ${created}, skipped ${skipped}. Scores stay blank until a human fills them.`);
