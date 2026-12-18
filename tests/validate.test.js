import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isValidName, scanSecrets, validateConfig } from "../lib/validate.js";

// The installed tool version, read from package.json — never a
// hardcoded literal — so a version bump cannot stale this test.
const PKG_VERSION = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8")
).version;

test("validateConfig warns when config version differs from package version", () => {
  const { warnings } = validateConfig({
    name: "t",
    rules: ["Do x."],
    version: "1.0.0",
  });
  const joined = warnings.join("\n");
  assert.match(joined, /1\.0\.0/);
  assert.match(joined, new RegExp(PKG_VERSION.replace(/\./g, "\\.")));
});

test("scanSecrets is exported and flags a key in arbitrary text", () => {
  const errors = [];
  scanSecrets("skill body", "key sk-ant-abcdefghij123456", errors);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /sk-a••••/);
  assert.doesNotMatch(errors[0], /sk-ant-abcdefghij123456/);
});

test("validateConfig rejects bad types and duplicate runtimes", () => {
  const { errors, ok } = validateConfig({
    name: "t",
    rules: ["Do x."],
    runtimes: ["claude", "claude"],
    skills: ["nonl", 42],
  });
  assert.equal(ok, false);
  const joined = errors.join("\n");
  assert.match(joined, /42/);
  assert.match(joined, /not a string/);
  assert.match(joined, /claude/);
  assert.match(joined, /twice|duplicate/i);
});

// --- Secret scanner: B-1 formats + W-1 evasions (audit 2026-11-24) ---
// Fake values built by repeating a marker, exactly like the audit
// fixtures in /tmp/audit38 — never real credentials.
const rep = (s, n) => (s.repeat(Math.ceil(n / s.length))).slice(0, n);
const flagged = (text) => {
  const errors = [];
  scanSecrets("test", text, errors);
  return errors;
};

test("scanSecrets flags a Stripe live key (sk_live_)", () => {
  const errors = flagged(`Never share the Stripe live key sk_live_${rep("FAKE0", 24)} outside the team.`);
  assert.ok(errors.length >= 1, "Stripe sk_live_ must be flagged");
  assert.match(errors.join("\n"), /Stripe/);
});

test("scanSecrets flags a Stripe test key (sk_test_)", () => {
  const errors = flagged(`Stripe test key sk_test_${rep("FAKE0", 24)} for local dev.`);
  assert.ok(errors.length >= 1, "Stripe sk_test_ must be flagged");
  assert.match(errors.join("\n"), /Stripe/);
});

test("scanSecrets flags a Google API key (AIza…)", () => {
  const errors = flagged(`The Google API key AIza${rep("FAKE0", 35)} is for the demo project.`);
  assert.ok(errors.length >= 1, "Google AIza key must be flagged");
  assert.match(errors.join("\n"), /Google/);
});

test("scanSecrets flags a SendGrid key (SG.<22>.<43>)", () => {
  const errors = flagged(`SendGrid key SG.${rep("FAKE0", 22)}.${rep("FAKE0", 43)} sends the mail.`);
  assert.ok(errors.length >= 1, "SendGrid key must be flagged");
  assert.match(errors.join("\n"), /SendGrid/);
});

test("scanSecrets flags a Supabase access token (sbp_…)", () => {
  const errors = flagged(`The Supabase access token sbp_${rep("FAKE0", 40)} manages the project.`);
  assert.ok(errors.length >= 1, "Supabase sbp_ token must be flagged");
  assert.match(errors.join("\n"), /Supabase/);
});

test("scanSecrets flags an Authorization: Bearer token", () => {
  const errors = flagged(`Call the API with Authorization: Bearer ${rep("FAKE0TOKEN0", 36)} on every request.`);
  assert.ok(errors.length >= 1, "Bearer token must be flagged");
  assert.match(errors.join("\n"), /Bearer/);
});

test("scanSecrets flags a standalone AWS secret access key in prose", () => {
  const awsSecret = `${rep("FAKE0", 10)}/${rep("FAKE0", 9)}+${rep("FAKE0", 9)}/${rep("FAKE0", 9)}`;
  assert.equal(awsSecret.length, 40);
  const errors = flagged(`The AWS secret access key is ${awsSecret} - keep it safe.`);
  assert.ok(errors.length >= 1, "40-char AWS secret in secret context must be flagged");
});

test("scanSecrets flags an AWS secret in assignment form with an early slash", () => {
  const awsSecret = `${rep("FAKE0", 5)}/${rep("FAKE0", 34)}`;
  assert.equal(awsSecret.length, 40);
  const errors = flagged(`aws_secret = "${awsSecret}"`);
  assert.ok(errors.length >= 1, "aws_secret assignment must be flagged");
});

test("scanSecrets flags a bare 40-char hex credential in a secret-labelled context", () => {
  const errors = flagged(`The deploy credential is a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0 - keep it safe.`);
  assert.ok(errors.length >= 1, "40-char hex credential after 'credential is' must be flagged");
});

test("scanSecrets flags a JSON-quoted api_key (W-1 evasion a)", () => {
  const errors = flagged(`Example config: {"api_key": "${rep("FAKE0", 24)}"} goes in the vault.`);
  assert.ok(errors.length >= 1, "JSON-quoted api_key must be flagged");
});

test("scanSecrets flags base64 with an early slash in an assignment (W-1 evasion b)", () => {
  const errors = flagged(`api_key = "QUJD/${rep("FAKE0", 16)}"`);
  assert.ok(errors.length >= 1, "base64 value with early '/' must be flagged");
});

// --- Controls: previously covered formats must stay covered ---
test("scanSecrets still flags the previously covered formats", () => {
  const cases = [
    `The OpenAI key sk-${rep("FAKE0", 24)} is used for embeddings.`,
    `The GitHub token ghp_${rep("FAKE0", 36)} is used by CI.`,
    `Database: postgres://appuser:FAKEPASS0WORD@db.example.com:5432/app`,
    `password = "${rep("FAKE0", 20)}"`,
    `api_key = "QUJDREVGR0hJSktMTU5PUA=="`,
  ];
  for (const text of cases) {
    assert.ok(flagged(text).length >= 1, `control must stay flagged: ${text.slice(0, 40)}…`);
  }
});

// --- False-positive controls: ordinary content must NOT be flagged ---
test("scanSecrets does not flag a bare git SHA in ordinary prose", () => {
  const errors = flagged(`The rollback anchor is commit 3a3dbf4d622d74974c78d35bc8f7af4152ee4793 on main.`);
  assert.equal(errors.length, 0);
});

test("scanSecrets does not flag base64 image data in a non-secret context", () => {
  const errors = flagged(
    `Inline icon: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==`
  );
  assert.equal(errors.length, 0);
});

test("scanSecrets does not flag a Stripe publishable key (pk_live_ is public by design)", () => {
  const errors = flagged(`Stripe publishable key pk_live_${rep("FAKE0", 24)} ships in the browser bundle.`);
  assert.equal(errors.length, 0);
});

// --- Secret scanner: R2 keyword evasions (re-audit 2026-11-24) ---
// R2-N1: the AWS secret's canonical identifier spellings — the keyword
// is one segment of a compound identifier, not the whole identifier.
// The value is AWS's own published documentation example key.
const AWS_EXAMPLE_SECRET = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";

test("scanSecrets flags AWS_SECRET_ACCESS_KEY in env form (R2-N1)", () => {
  const errors = flagged(`AWS_SECRET_ACCESS_KEY=${AWS_EXAMPLE_SECRET}`);
  assert.ok(errors.length >= 1, "AWS_SECRET_ACCESS_KEY env assignment must be flagged");
});

test("scanSecrets flags aws_secret_access_key in JSON form (R2-N1)", () => {
  const errors = flagged(`{"aws_secret_access_key": "${AWS_EXAMPLE_SECRET}"}`);
  assert.ok(errors.length >= 1, "aws_secret_access_key JSON assignment must be flagged");
});

test("scanSecrets flags an identifier-labelled AWS secret with no separator (R2-N1)", () => {
  const errors = flagged(`aws_secret_access_key is ${AWS_EXAMPLE_SECRET}`);
  assert.ok(errors.length >= 1, "identifier-labelled 40-char secret must be flagged");
});

test("scanSecrets flags a space-spelled keyword assignment (R2-N2)", () => {
  const errors = flagged(`api key = "${rep("FAKE0", 24)}"`);
  assert.ok(errors.length >= 1, "'api key = …' must be flagged");
});

test("scanSecrets flags a keyword that prefixes a longer hyphenated name (R2-N2)", () => {
  const errors = flagged(`{"secret-key": "${rep("FAKE0", 24)}"}`);
  assert.ok(errors.length >= 1, "'secret-key' JSON assignment must be flagged");
});

test("scanSecrets flags a space-spelled access-key label before a 40-char value (R2-N2)", () => {
  const b64 = `${rep("FAKE0", 10)}/${rep("FAKE0", 9)}+${rep("FAKE0", 9)}/${rep("FAKE0", 9)}`;
  assert.equal(b64.length, 40);
  const errors = flagged(`the access key is ${b64}`);
  assert.ok(errors.length >= 1, "'the access key is <40-char>' must be flagged");
});

test("scanSecrets flags case variants of fixed-format prefixes (R2-N3)", () => {
  const cases = [
    `Stripe key SK_LIVE_${rep("FAKE0", 24)} here.`,
    `Stripe key Sk_Live_${rep("FAKE0", 24)} here.`,
    `SendGrid key sg.${rep("FAKE0", 22)}.${rep("FAKE0", 43)} here.`,
    `Supabase token SBP_${rep("FAKE0", 40)} here.`,
  ];
  for (const text of cases) {
    assert.ok(flagged(text).length >= 1, `case variant must be flagged: ${text.slice(0, 40)}…`);
  }
});

test("scanSecrets flags a long secret label before a 40-char value (R2-N4)", () => {
  const b64 = `${rep("FAKE0", 10)}/${rep("FAKE0", 9)}+${rep("FAKE0", 9)}/${rep("FAKE0", 9)}`;
  assert.equal(b64.length, 40);
  const errors = flagged(`The secret access key for the production database server is ${b64}`);
  assert.ok(errors.length >= 1, "long-labelled 40-char secret must be flagged");
});

// --- False-positive controls for the R2 keyword shapes ---
test("scanSecrets does not flag keyword prose with no credential value (R2 controls)", () => {
  const cases = [
    `the access key is stored in the vault`,
    `Rotate the secret key every 90 days, keep the api key in the vault, and never commit a password to the repository.`,
    `Set the AWS_SECRET_ACCESS_KEY environment variable in your deployment dashboard; never hardcode it in source code or commit it to version control.`,
    `Good secret-key management means rotating credentials on a schedule and storing them in a vault.`,
  ];
  for (const text of cases) {
    assert.equal(flagged(text).length, 0, `keyword prose must not be flagged: ${text.slice(0, 50)}…`);
  }
});

test("isValidName rejects traversal and non-strings", () => {
  assert.equal(isValidName("../../../evil"), false);
  assert.equal(isValidName("../README"), false);
  assert.equal(isValidName("a/b"), false);
  assert.equal(isValidName(""), false);
  assert.equal(isValidName(42), false);
  assert.equal(isValidName("safe-editing"), true);
  assert.equal(isValidName("rea"), true);
});

test("scanSecrets flags a GitLab personal access token", () => {
  const errors = flagged("glpat-" + "x".repeat(20));
  assert.match(errors.join("\n"), /GitLab personal access token/);
  assert.equal(flagged("glpat-" + "x".repeat(19)).length, 0);
});
test("scanSecrets flags a Hugging Face token", () => {
  const errors = flagged("hf_" + "x".repeat(30));
  assert.match(errors.join("\n"), /Hugging Face token/);
  assert.equal(flagged("hf_" + "x".repeat(29)).length, 0);
});
test("scanSecrets flags a Google OAuth access token", () => {
  const errors = flagged("ya29." + "x".repeat(40));
  assert.match(errors.join("\n"), /Google OAuth access token/);
  assert.equal(flagged("ya29." + "x".repeat(39)).length, 0);
});
test("scanSecrets does not flag short lookalikes in prose", () => {
  assert.equal(flagged("the hf_ prefix and glpat-x example, ya29. short").length, 0);
});
test("SECURITY.md does not drift from package version or backup behavior", () => {
  const sec = readFileSync(new URL("../SECURITY.md", import.meta.url), "utf8");
  const sentences = sec.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/);
  for (const s of sentences.filter((x) => /\.bak/i.test(x))) {
    assert.match(s, /\b(no|never|not)\b/i, `.bak sentence must not promise a backup: ${s}`);
  }
  const minor = PKG_VERSION.split(".").slice(0,2).join(".");
  assert.match(sec, new RegExp(minor.replace(/\./g,"\\.") + "\\.x"));
});
