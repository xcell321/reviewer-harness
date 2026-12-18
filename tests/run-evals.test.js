import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/run-evals.mjs", import.meta.url));

test("run-evals creates 13 blank result files and overwrites none on re-run", () => {
  const out = mkdtempSync(join(tmpdir(), "rh-evals-"));
  const first = execFileSync(process.execPath, [script, "--out", out], { encoding: "utf8" });
  const files = readdirSync(out).filter((f) => f.endsWith(".md")).sort();
  assert.equal(files.length, 13, first);
  // Simulate a human filling one in; a re-run must not touch it.
  const filled = join(out, files[0]);
  writeFileSync(filled, "human scores here\n");
  const second = execFileSync(process.execPath, [script, "--out", out], { encoding: "utf8" });
  assert.match(second, /created 0/);
  assert.equal(readFileSync(filled, "utf8"), "human scores here\n");
  assert.equal(readdirSync(out).filter((f) => f.endsWith(".md")).length, 13);
});
