import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildIndex, buildGraph, parseFrontmatter, validateInferred, detectCommunities, queryContext, tokenizeQuery, initMemory, readNotes, readVaultNotes } from "../lib/memory.js";

// S-30: every temp dir created here is registered and removed by
// the after() hook — no leaks.
const madeDirs = [];
after(() => {
  for (const dir of madeDirs) rmSync(dir, { recursive: true, force: true });
});

function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), "memory-test-"));
  madeDirs.push(dir);
  return dir;
}

test("memory index writes are atomic", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  writeFileSync(join(mem, "project.md"), "# Project\n\nSee [[decisions]].\n");
  writeFileSync(join(mem, "decisions.md"), "# Decisions\n\nLinked back to [[project]].\n");

  const stats = buildIndex(dir);
  assert.equal(stats.notes, 2);
  assert.equal(stats.edges, 2);

  const graph = join(mem, "graph.json");
  const index = join(mem, "INDEX.md");
  assert.equal(existsSync(graph), true);
  assert.equal(existsSync(index), true);
  assert.match(readFileSync(index, "utf8"), /Memory Index/);
  assert.deepEqual(
    readdirSync(mem).filter((f) => f.endsWith(".tmp")),
    [],
    "no .tmp files remain in memory/"
  );

  // A second buildIndex after a change rotates a backup of graph.json
  // (memory writes go through writeSafe — F-W16 memory half).
  const before = readFileSync(graph, "utf8");
  writeFileSync(join(mem, "project.md"), "# Project\n\nNo links now.\n");
  buildIndex(dir);
  assert.equal(readFileSync(graph + ".bak", "utf8"), before);
  assert.deepEqual(
    readdirSync(mem).filter((f) => f.endsWith(".tmp")),
    []
  );
});

test("parseFrontmatter reads scalars and every tag form", () => {
  const inline = parseFrontmatter(
    "---\ntype: decision\ntags: [auth, security]\nsummary: Why JWT won\n---\n# Auth\n"
  );
  assert.equal(inline.data.type, "decision");
  assert.deepEqual(inline.data.tags, ["auth", "security"]);
  assert.equal(inline.data.summary, "Why JWT won");
  assert.match(inline.body, /# Auth/);

  const comma = parseFrontmatter("---\ntags: auth, security\n---\nbody\n");
  assert.deepEqual(comma.data.tags, ["auth", "security"]);

  const block = parseFrontmatter("---\ntags:\n  - auth\n  - security\n---\nbody\n");
  assert.deepEqual(block.data.tags, ["auth", "security"]);

  const none = parseFrontmatter("# Plain\n\nNo frontmatter.\n");
  assert.deepEqual(none.data.tags, []);
  assert.equal(none.body, "# Plain\n\nNo frontmatter.\n");
});

test("memory graph carries frontmatter and EXTRACTED edge tags", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  // The [[not-a-link]] inside the summary is metadata, not an edge.
  writeFileSync(
    join(mem, "auth.md"),
    "---\ntype: decision\ntags: [auth, security]\nsummary: Login flow, see [[not-a-link]]\n---\n# Auth\n\nUses [[project]].\n"
  );
  writeFileSync(join(mem, "project.md"), "# Project\n\nBack to [[auth]].\n");
  writeFileSync(join(mem, "lonely.md"), "# Lonely\n\nNo links at all.\n");

  const stats = buildIndex(dir);
  assert.equal(stats.notes, 3);
  assert.equal(stats.edges, 2);

  const graph = JSON.parse(readFileSync(join(mem, "graph.json"), "utf8"));
  const auth = graph.nodes.find((n) => n.id === "auth");
  assert.deepEqual(auth.tags, ["auth", "security"]);
  assert.equal(auth.type, "decision");
  assert.equal(auth.summary, "Login flow, see [[not-a-link]]");
  const project = graph.nodes.find((n) => n.id === "project");
  assert.deepEqual(project.tags, []);
  assert.ok(graph.edges.every((e) => e.tag === "EXTRACTED"));
  assert.ok(!graph.edges.some((e) => e.to === "not-a-link"));

  const report = readFileSync(join(mem, "REPORT.md"), "utf8");
  assert.match(report, /# Memory Report/);
  assert.match(report, /## Most connected notes/);
  // auth and project tie at 2 connections; id order puts auth first.
  assert.ok(report.indexOf("[[auth]]") < report.indexOf("[[lonely]]"));
  assert.match(report, /`security` — \[\[auth\]\]/);
  assert.match(report, /## Isolated notes/);
  assert.match(report, /\[\[lonely\]\]/);

  // REPORT.md quotes [[links]] but is generated, not a note: a
  // rebuild must keep the same note count.
  const again = buildIndex(dir);
  assert.equal(again.notes, 3);
});

test("validateInferred keeps valid proposals and rejects the rest with reasons", () => {
  const notes = [{ id: "auth" }, { id: "deploy" }, { id: "hosting" }];
  const extracted = [{ from: "auth", to: "deploy", type: "link", tag: "EXTRACTED" }];
  const { edges, rejected } = validateInferred(
    notes,
    [
      { from: "auth", to: "hosting", confidence: 0.8, rationale: "Same TLS setup." },
      { from: "auth", to: "ghost", confidence: 0.9, rationale: "Unknown note." },
      { from: "auth", to: "auth", confidence: 0.9, rationale: "Self link." },
      { from: "deploy", to: "hosting", confidence: 1.5, rationale: "Out of range." },
      { from: "deploy", to: "hosting", confidence: 0.5, rationale: "  " },
      { from: "auth", to: "deploy", confidence: 0.7, rationale: "Duplicates the link." },
      { from: "deploy", to: "auth", confidence: 0.4, rationale: "Weaker duplicate." },
      { from: "deploy", to: "auth", confidence: 0.9, rationale: "Stronger duplicate wins.", relation: "depends-on" },
    ],
    extracted
  );
  // The valid proposal + the stronger duplicate survive.
  assert.equal(edges.length, 2);
  const kept = edges.find((e) => e.from === "deploy" && e.to === "auth");
  assert.equal(kept.tag, "INFERRED");
  assert.equal(kept.confidence, 0.9);
  assert.equal(kept.relation, "depends-on");
  // Unknown note, self-link, out-of-range confidence, blank
  // rationale, extracted duplicate, weaker duplicate = 6 rejections.
  assert.equal(rejected.length, 6);
  assert.ok(rejected.every((r) => typeof r.reason === "string" && r.reason.length > 0));

  // A non-array payload is one file-level rejection, not a crash.
  const bad = validateInferred(notes, { nope: true }, extracted);
  assert.equal(bad.edges.length, 0);
  assert.equal(bad.rejected.length, 1);
});

test("inferred edges land in graph.json and REPORT.md, distinct from EXTRACTED", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  // Two tight clusters of three (fully linked), nothing between them.
  const cluster = (a, b, c) => {
    writeFileSync(join(mem, `${a}.md`), `# ${a}\n\nLinks [[${b}]] and [[${c}]].\n`);
    writeFileSync(join(mem, `${b}.md`), `# ${b}\n\nLinks [[${a}]] and [[${c}]].\n`);
    writeFileSync(join(mem, `${c}.md`), `# ${c}\n\nLinks [[${a}]] and [[${b}]].\n`);
  };
  cluster("auth", "session", "tokens");
  cluster("deploy", "hosting", "dns");
  writeFileSync(
    join(mem, "inferred.json"),
    JSON.stringify([
      { from: "auth", to: "deploy", confidence: 0.8, rationale: "Both describe the production login check." },
      { from: "auth", to: "nowhere", confidence: 0.9, rationale: "Points at a note that does not exist." },
    ])
  );

  const stats = buildIndex(dir);
  assert.equal(stats.notes, 6);
  assert.equal(stats.inferred, 1);
  assert.equal(stats.rejected, 1);
  assert.equal(stats.edges, 13); // 12 extracted + 1 inferred

  const graph = JSON.parse(readFileSync(join(mem, "graph.json"), "utf8"));
  const inferredEdge = graph.edges.find((e) => e.tag === "INFERRED");
  assert.equal(inferredEdge.from, "auth");
  assert.equal(inferredEdge.to, "deploy");
  assert.equal(inferredEdge.confidence, 0.8);
  assert.match(inferredEdge.rationale, /production login check/);
  assert.equal(graph.edges.filter((e) => e.tag === "EXTRACTED").length, 12);
  // The bridge does not merge the clusters: two communities of 3.
  const multi = graph.communities.filter((c) => c.members.length > 1);
  assert.equal(multi.length, 2);
  assert.ok(multi.every((c) => c.members.length === 3));

  const report = readFileSync(join(mem, "REPORT.md"), "utf8");
  assert.match(report, /12 EXTRACTED/);
  assert.match(report, /1 INFERRED/);
  assert.match(report, /## Communities/);
  assert.match(report, /## Inferred connections/);
  assert.match(report, /## Surprising connections/);
  assert.match(report, /## Needs review — rejected inferred edges/);
  assert.match(report, /auth.*→.*nowhere|nowhere/);
});

test("detectCommunities is deterministic and separates unlinked clusters", () => {
  const notes = ["a", "b", "c", "x", "y", "z", "solo"].map((id) => ({ id }));
  const link = (from, to) => ({ from, to, type: "link", tag: "EXTRACTED" });
  const edges = [
    link("a", "b"), link("b", "c"), link("a", "c"),
    link("x", "y"), link("y", "z"), link("x", "z"),
  ];
  const first = detectCommunities(notes, edges);
  const second = detectCommunities(notes, edges);
  assert.deepEqual(first, second);
  const multi = first.filter((c) => c.members.length > 1);
  assert.deepEqual(
    multi.map((c) => c.members),
    [["a", "b", "c"], ["x", "y", "z"]]
  );
});

test("tokenizeQuery drops stopwords and short words, dedupes", () => {
  assert.deepEqual(tokenizeQuery("How does the auth flow work?"), ["auth", "flow", "work"]);
  assert.deepEqual(tokenizeQuery("auth auth AUTH"), ["auth"]);
});

function seedVault(dir) {
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  const notes = {
    "project.md": "# Project\n\nHub note. Auth lives in [[auth-flow]]; deploys in [[deploy-guide]].\n",
    "auth-flow.md": "---\ntags: [auth, security]\nsummary: How login sessions and JWT auth work.\n---\n# Auth Flow\n\nThe auth session uses JWT tokens. See [[session-notes]] and [[token-refresh]].\n",
    "session-notes.md": "# Session Notes\n\nSession storage for the auth flow. Back to [[auth-flow]].\n",
    "token-refresh.md": "# Token Refresh\n\nRefresh token rotation for auth sessions. See [[auth-flow]].\n",
    "deploy-guide.md": "# Deploy Guide\n\nDeploy steps and hosting setup. See [[hosting-setup]] and [[dns-records]].\n",
    "hosting-setup.md": "# Hosting Setup\n\nHosting provider configuration. See [[deploy-guide]].\n",
    "dns-records.md": "# DNS Records\n\nDNS records for the hosted domain. See [[deploy-guide]].\n",
    "changelog.md": "# Changelog\n\nRelease history, dates and version numbers only.\n",
  };
  for (const [file, text] of Object.entries(notes)) writeFileSync(join(mem, file), text);
  buildIndex(dir);
  return mem;
}

test("queryContext returns the matching cluster, not the whole memory", () => {
  const dir = tempDir();
  seedVault(dir);
  // hops: 1 — seeds + direct neighbors only. (The project hub note
  // mentions auth, so it is itself a seed; at 2 hops its deploy
  // links would legitimately pull the second cluster in.)
  const r = queryContext(dir, "how does auth session work", { hops: 1 });
  const ids = r.notes.map((n) => n.id);
  assert.equal(ids[0], "auth-flow");
  assert.ok(ids.includes("session-notes"), "seed neighbor included");
  assert.ok(ids.includes("token-refresh"), "seed neighbor included");
  assert.ok(!ids.includes("dns-records"), "distant cluster excluded");
  assert.ok(!ids.includes("hosting-setup"), "distant cluster excluded");
  assert.ok(!ids.includes("changelog"), "unrelated note excluded");
  assert.ok(r.notes.length <= 5, `expected ~5 notes, got ${r.notes.length}`);
  assert.ok(r.notes.length < 8, "not the whole memory");
});

test("queryContext respects the token budget and is deterministic", () => {
  const dir = tempDir();
  seedVault(dir);
  const small = queryContext(dir, "auth session", { budget: 60 });
  assert.ok(small.notes.length >= 1, "at least the best note is emitted");
  assert.ok(small.notes.length < 3, "budget cut the result down");
  const a = queryContext(dir, "auth session");
  const b = queryContext(dir, "auth session");
  assert.deepEqual(a, b);
});

test("queryContext with no matching terms returns no notes", () => {
  const dir = tempDir();
  seedVault(dir);
  const r = queryContext(dir, "quantum blockchain synergy");
  assert.deepEqual(r.seeds, []);
  assert.deepEqual(r.notes, []);
});

test("initMemory seeds the ICM stage folders with CONTEXT.md contracts", () => {
  const dir = tempDir();
  const r = initMemory(dir);
  for (const stage of ["00-inbox", "01-active", "02-decisions", "03-archive"]) {
    const ctx = join(dir, "memory", stage, "CONTEXT.md");
    assert.equal(existsSync(ctx), true, `${stage}/CONTEXT.md exists`);
    assert.ok(r.created.includes(`${stage}/CONTEXT.md`));
    assert.match(readFileSync(ctx, "utf8"), /## Inputs/);
  }
  // CONTEXT.md files are contracts, not notes: only the 2 starters count.
  assert.equal(r.notes, 2);
  // Re-init never overwrites a project's own edit to a contract.
  const ctx = join(dir, "memory", "00-inbox", "CONTEXT.md");
  writeFileSync(ctx, "# My own contract\n");
  initMemory(dir);
  assert.equal(readFileSync(ctx, "utf8"), "# My own contract\n");
});

test("staged notes join the graph with their stage; root notes have none", () => {
  const dir = tempDir();
  initMemory(dir);
  writeFileSync(
    join(dir, "memory", "01-active", "auth-work.md"),
    "# Auth Work\n\nIn progress; relates to [[project]].\n"
  );
  const stats = buildIndex(dir);
  assert.equal(stats.notes, 3);
  const graph = JSON.parse(readFileSync(join(dir, "memory", "graph.json"), "utf8"));
  const staged = graph.nodes.find((n) => n.id === "auth-work");
  assert.equal(staged.stage, "01-active");
  assert.equal(staged.file, "01-active/auth-work.md");
  const root = graph.nodes.find((n) => n.id === "project");
  assert.equal("stage" in root, false);
  assert.ok(graph.edges.some((e) => e.from === "auth-work" && e.to === "project"));
  const index = readFileSync(join(dir, "memory", "INDEX.md"), "utf8");
  assert.match(index, /auth-work.*stage: 01-active/);
  const notes = readNotes(dir);
  assert.equal(notes.find((n) => n.id === "auth-work").stage, "01-active");
});

test("readVaultNotes walks nested folders, skips dot-folders, first basename wins", () => {
  const vault = tempDir();
  mkdirSync(join(vault, "Projects", "Deep"), { recursive: true });
  mkdirSync(join(vault, ".obsidian"), { recursive: true });
  writeFileSync(join(vault, ".obsidian", "hidden.md"), "# Hidden\n");
  writeFileSync(join(vault, "Projects", "auth-vault.md"), "# Vault Auth\n\nVault note about JWT auth.\n");
  writeFileSync(join(vault, "Projects", "Deep", "auth-vault.md"), "# Duplicate\n");
  writeFileSync(join(vault, "top.md"), "# Top\n\nLinks [[auth-vault]].\n");
  const notes = readVaultNotes(vault);
  assert.deepEqual(notes.map((n) => n.id).sort(), ["auth-vault", "top"]);
  assert.equal(notes.find((n) => n.id === "auth-vault").file, "Projects/auth-vault.md");
  assert.equal(notes.find((n) => n.id === "auth-vault").source, "vault");
  assert.deepEqual(readVaultNotes(join(vault, "does-not-exist")), []);
});

// Capture the stderr warnings lib/memory.js emits (its warning
// channel) while fn runs, restoring console.error afterwards.
function captureWarnings(fn) {
  const original = console.error;
  const messages = [];
  console.error = (...args) => messages.push(args.join(" "));
  try {
    return { result: fn(), messages };
  } finally {
    console.error = original;
  }
}

const PLANTED_KEY = "sk-ABCDEFGHIJKLMNOPQRSTUVWX";

test("W-2: secrets in note titles, summaries and bodies never reach generated files or context", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  writeFileSync(join(mem, "titled.md"), `# Leaky ${PLANTED_KEY}\n\nClean body text.\n`);
  writeFileSync(
    join(mem, "summarized.md"),
    `---\nsummary: Setup uses ${PLANTED_KEY} for access\n---\n# Summarized\n\nClean body too.\n`
  );
  writeFileSync(join(mem, "bodied.md"), `# Bodied\n\nalpha body carrying ${PLANTED_KEY} inside.\n`);

  const built = captureWarnings(() => buildIndex(dir));
  const joined = built.messages.join("\n");
  assert.ok(joined.includes('"titled"') && joined.includes("title"), "warning names the titled note + field");
  assert.ok(joined.includes('"summarized"') && joined.includes("summary"), "warning names the summarized note + field");
  assert.ok(joined.includes("sk-A••••"), "warning shows only the redacted first-4 form");
  assert.ok(!joined.includes(PLANTED_KEY), "warning never prints the secret itself");

  for (const file of ["graph.json", "INDEX.md", "REPORT.md"]) {
    assert.ok(
      !readFileSync(join(mem, file), "utf8").includes(PLANTED_KEY),
      `${file} must not contain the verbatim key`
    );
  }
  const graph = JSON.parse(readFileSync(join(mem, "graph.json"), "utf8"));
  assert.equal(graph.nodes.find((n) => n.id === "titled").title, "titled", "tripping title falls back to the note id");
  assert.equal("summary" in graph.nodes.find((n) => n.id === "summarized"), false, "tripping summary is omitted");

  const ctx = captureWarnings(() => queryContext(dir, "alpha body"));
  assert.ok(ctx.result.notes.length >= 1, "the matching note is still returned, body withheld");
  assert.ok(
    !JSON.stringify(ctx.result.notes.map((n) => n.text)).includes(PLANTED_KEY),
    "context output must not contain the verbatim key"
  );
  assert.ok(
    ctx.messages.join("\n").includes('"bodied"'),
    "context warning names the note whose body tripped the scanner"
  );
  assert.match(ctx.result.notes[0].text, /withheld/);
});

const STRIPE_KEY = "sk_live_ABCDEFGHIJKLMNOP1234";

test("NEW-1: secrets in frontmatter tags and type never reach generated files; clean tags stay", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  writeFileSync(
    join(mem, "tagged.md"),
    `---\ntags: [clean, ${STRIPE_KEY}]\ntype: ${STRIPE_KEY}\ndate: 2026-01-02\n---\n# Tagged\n\nClean body text.\n`
  );

  const built = captureWarnings(() => buildIndex(dir));
  const joined = built.messages.join("\n");
  assert.ok(joined.includes('"tagged"') && joined.includes("tag"), "warning names the note + the tag field");
  assert.ok(joined.includes('"tagged"') && joined.includes("type"), "warning names the note + the type field");
  assert.ok(joined.includes("sk_l••••"), "warnings show only the redacted first-4 form");
  assert.ok(!joined.includes(STRIPE_KEY), "warnings never print the secret itself");

  for (const file of ["graph.json", "REPORT.md"]) {
    assert.ok(
      !readFileSync(join(mem, file), "utf8").includes(STRIPE_KEY),
      `${file} must not contain the verbatim key from tags/type`
    );
  }
  const graph = JSON.parse(readFileSync(join(mem, "graph.json"), "utf8"));
  const node = graph.nodes.find((n) => n.id === "tagged");
  assert.deepEqual(node.tags, ["clean"], "the tripping tag is dropped, clean tags are kept");
  assert.equal("type" in node, false, "a tripping type is omitted from the graph node");
  // date is exempt by design: it is carried on the note object but
  // never copied into graph.json, INDEX.md, REPORT.md or context
  // output, so it is left unscanned and untouched.
  assert.equal(readNotes(dir).find((n) => n.id === "tagged").date, "2026-01-02");
});

test("NEW-2: secrets in vault note titles and summaries are withheld like project notes", () => {
  const dir = tempDir();
  initMemory(dir);
  const vault = tempDir();
  writeFileSync(
    join(vault, "vnote.md"),
    `---\nsummary: vault summary ${PLANTED_KEY}\n---\n# Vault ${PLANTED_KEY}\n\nalpha vault body.\n`
  );

  const read = captureWarnings(() => readVaultNotes(vault));
  assert.equal(read.result.length, 1);
  assert.equal(read.result[0].title, "vnote", "a tripping vault title falls back to the note id");
  assert.equal("summary" in read.result[0], false, "a tripping vault summary is omitted");
  const joined = read.messages.join("\n");
  assert.ok(joined.includes('"vnote"') && joined.includes("title"), "warning names the vault note + title field");
  assert.ok(joined.includes('"vnote"') && joined.includes("summary"), "warning names the vault note + summary field");
  assert.ok(!joined.includes(PLANTED_KEY), "warnings never print the secret itself");

  // Query by the fallback title (the id): the note's body is
  // withheld by the W-2 body scan — its heading carries the key —
  // so body terms score against the placeholder, not the raw body.
  const ctx = captureWarnings(() => queryContext(dir, "vnote", { vaultDir: vault }));
  const emitted = ctx.result.notes.find((n) => n.id === "vnote");
  assert.ok(emitted, "the vault note is still returned");
  assert.equal(emitted.title, "vnote", "context output carries the fallback title, not the key");
  assert.ok(
    !JSON.stringify(ctx.result.notes).includes(PLANTED_KEY),
    "no part of the context output contains the verbatim key"
  );
});

const probeDir = tempDir();
writeFileSync(join(probeDir, "probe"), "");
const needsCaseSensitiveFs = {
  skip: existsSync(join(probeDir, "PROBE")) && "needs a case-sensitive filesystem",
};

// Case-variant duplicate fixture (NEW-3): Auth.md + auth.md share
// one lowercase id; a linker spells the target both ways. Path
// order decides the winner — derived from readNotes, not assumed.
function seedCaseVariants(dir) {
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  writeFileSync(join(mem, "Auth.md"), "# Auth Upper\n\nalpha upperbody unique\n");
  writeFileSync(join(mem, "auth.md"), "# Auth Lower\n\nalpha lowerbody unique\n");
  writeFileSync(join(mem, "linker.md"), "# Linker\n\nSee [[auth]] and [[Auth]].\n");
  const { result: notes, messages } = captureWarnings(() => readNotes(dir));
  const winner = notes.find((n) => n.id.toLowerCase() === "auth");
  return { notes, winner, messages };
}

test("NEW-3a: queryContext emits exactly one body for a case-variant pair — the documented winner", needsCaseSensitiveFs, () => {
  const dir = tempDir();
  const { winner } = seedCaseVariants(dir);
  const winnerBody = winner.file === "auth.md" ? "lowerbody" : "upperbody";
  const loserBody = winner.file === "auth.md" ? "upperbody" : "lowerbody";

  const { result } = captureWarnings(() => queryContext(dir, "alpha"));
  const variants = result.notes.filter((n) => n.id.toLowerCase() === "auth");
  assert.equal(variants.length, 1, "exactly one note is emitted for the case-variant pair");
  assert.equal(variants[0].id, winner.id, "the emitted note is the first in path order");
  assert.match(variants[0].text, new RegExp(winnerBody), "the winner's body is emitted");
  assert.ok(
    !result.notes.some((n) => n.text.includes(loserBody)),
    "the loser's body never reaches the context output"
  );
});

test("NEW-3b/c: inferred edges resolve first-wins like extracted ones, and case-variant links dedupe", () => {
  const dir = tempDir();
  const { notes, winner } = seedCaseVariants(dir);

  const graph = buildGraph(notes);
  const linkerEdges = graph.edges.filter((e) => e.from === "linker");
  assert.equal(linkerEdges.length, 1, "[[auth]] + [[Auth]] from one linker emit ONE edge, not two");
  assert.equal(linkerEdges[0].to, winner.id, "the extracted edge resolves to the first-wins note");

  const { edges } = validateInferred(
    notes,
    [{ from: "linker", to: "AUTH", confidence: 0.5, rationale: "Same target, other spelling." }],
    []
  );
  assert.equal(edges.length, 1);
  assert.equal(edges[0].to, winner.id, "the inferred edge resolves to the SAME note as the extracted edge");
  assert.equal(edges[0].to, linkerEdges[0].to);
});

// F-1 fixture: like seedCaseVariants, but the LOSING variant links
// outward ([[linker]]) — the shape NEW-3a missed, because its
// variants carried no outgoing links. buildGraph legitimately keeps
// both variants as nodes, so the loser's edge enters the graph;
// queryContext must still emit the winner exactly once. Winner and
// loser are derived from readNotes path order, not assumed: both
// files are written generically first, then the loser's file is
// rewritten with its outgoing link once path order is known.
function seedLinkingCaseVariants(dir, { crossLink = false, omitLoser = false } = {}) {
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  writeFileSync(join(mem, "Auth.md"), "# Auth Capital\n\nzebra capitalbody.\n");
  writeFileSync(join(mem, "auth.md"), "# Auth Small\n\nzebra smallbody.\n");
  writeFileSync(join(mem, "linker.md"), "# Linker\n\nzebra linkerbody. See [[auth]].\n");
  const { result: notes } = captureWarnings(() => readNotes(dir));
  const winner = notes.find((n) => n.id.toLowerCase() === "auth");
  const loserFile = winner.file === "auth.md" ? "Auth.md" : "auth.md";
  const loserTitle = loserFile === "Auth.md" ? "Auth Capital" : "Auth Small";
  const loserBody = winner.file === "auth.md" ? "capitalbody" : "smallbody";
  const winnerBody = winner.file === "auth.md" ? "smallbody" : "capitalbody";
  if (omitLoser) {
    // Control fixture: both variants are written first so path order
    // picks the SAME winner as the full fixture, then the loser's
    // file is removed — leaving exactly the winner (whose file the
    // full fixture never rewrites) plus the identical linker.
    rmSync(join(mem, loserFile));
    return { winner, winnerBody, loserBody };
  }
  const links = crossLink ? "See [[linker]] and [[auth]]." : "See [[linker]].";
  writeFileSync(join(mem, loserFile), `# ${loserTitle}\n\nzebra ${loserBody}. ${links}\n`);
  return { winner, winnerBody, loserBody };
}

test("F-1a: a LINKING case-variant loser does not re-emit the winner's body via BFS", needsCaseSensitiveFs, () => {
  const dir = tempDir();
  const { winner, winnerBody, loserBody } = seedLinkingCaseVariants(dir);

  const { result } = captureWarnings(() => queryContext(dir, "zebra"));
  const variants = result.notes.filter((n) => n.id.toLowerCase() === "auth");
  assert.equal(variants.length, 1, "the winner is emitted exactly once even though the loser links outward");
  assert.equal(variants[0].id, winner.id, "the emitted note is the first in path order");
  assert.match(variants[0].text, new RegExp(winnerBody), "the winner's body is emitted");
  assert.equal(
    result.notes.filter((n) => n.id === "linker").length,
    1,
    "the linker is emitted exactly once"
  );
  assert.ok(
    !result.notes.some((n) => n.text.includes(loserBody)),
    "the loser's body never reaches the context output"
  );
  // Budget discrimination: totalTokens must equal a control run over
  // the same winner + linker with NO losing variant. Pre-fix, the
  // duplicate emission also double-charged totalTokens (75 vs the
  // control's 51 on the original repro), so this fails pre-fix even
  // though "totalTokens == sum of emitted estTokens" would not.
  const controlDir = tempDir();
  seedLinkingCaseVariants(controlDir, { omitLoser: true });
  const { result: control } = captureWarnings(() => queryContext(controlDir, "zebra"));
  assert.deepEqual(
    result.notes.map((n) => n.id),
    control.notes.map((n) => n.id),
    "the emitted ids match the no-loser control exactly"
  );
  assert.equal(
    result.totalTokens,
    control.totalTokens,
    "totalTokens is not double-charged by the losing variant"
  );
});

test("F-1b: case variants linking to each other still emit the winner exactly once", needsCaseSensitiveFs, () => {
  const dir = tempDir();
  const { winner, winnerBody, loserBody } = seedLinkingCaseVariants(dir, { crossLink: true });

  // The graph itself is NOT shrunk by the fix: both case variants
  // stay as nodes (intended, confirmed by two audits) — the
  // exactly-one-body rule is queryContext's job alone.
  const { result: notes } = captureWarnings(() => readNotes(dir));
  const graph = buildGraph(notes);
  assert.equal(
    graph.nodes.filter((n) => n.id.toLowerCase() === "auth").length,
    2,
    "buildGraph still keeps both case-variant notes as nodes"
  );

  const { result } = captureWarnings(() => queryContext(dir, "zebra"));
  const variants = result.notes.filter((n) => n.id.toLowerCase() === "auth");
  assert.equal(variants.length, 1, "the winner is emitted exactly once even when the variants link to each other");
  assert.equal(variants[0].id, winner.id, "the emitted note is the first in path order");
  assert.match(variants[0].text, new RegExp(winnerBody), "the winner's body is emitted");
  assert.equal(
    result.notes.filter((n) => n.id === "linker").length,
    1,
    "the linker is emitted exactly once"
  );
  assert.ok(
    !result.notes.some((n) => n.text.includes(loserBody)),
    "the loser's body never reaches the context output"
  );
  // Same budget discrimination as F-1a: totalTokens must equal the
  // no-loser control's — a double emission double-charges it.
  const controlDir = tempDir();
  seedLinkingCaseVariants(controlDir, { crossLink: true, omitLoser: true });
  const { result: control } = captureWarnings(() => queryContext(controlDir, "zebra"));
  assert.deepEqual(
    result.notes.map((n) => n.id),
    control.notes.map((n) => n.id),
    "the emitted ids match the no-loser control exactly"
  );
  assert.equal(
    result.totalTokens,
    control.totalTokens,
    "totalTokens is not double-charged by the losing variant"
  );
});

test("W-3: duplicate note ids warn naming both paths; first in path order wins in context", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(join(mem, "01-active"), { recursive: true });
  writeFileSync(join(mem, "auth.md"), "# Auth Root\n\nrootbody unique\n");
  writeFileSync(join(mem, "01-active", "auth.md"), "# Auth Staged\n\nstagedbody unique\n");
  writeFileSync(join(mem, "linker.md"), "# Linker\n\nSee [[auth]].\n");

  const { result, messages } = captureWarnings(() => queryContext(dir, "auth"));
  const joined = messages.join("\n");
  assert.match(joined, /duplicate memory note id "auth"/);
  assert.ok(joined.includes('"auth.md"') && joined.includes('"01-active/auth.md"'), "warning names BOTH paths");
  // Documented resolution: first in path order (01-active/auth.md
  // sorts before auth.md) supplies the body — matching vault dedupe.
  const auth = result.notes.find((n) => n.id === "auth");
  assert.match(auth.text, /stagedbody unique/);
});

test("W-5: a directory named *.md inside a stage folder is not a note and does not crash", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(join(mem, "01-active", "trap.md"), { recursive: true });
  writeFileSync(join(mem, "real.md"), "# Real\n\nA real root note.\n");
  writeFileSync(join(mem, "01-active", "staged.md"), "# Staged\n\nA real staged note.\n");

  // Path order: 01-active/staged.md sorts before real.md.
  assert.deepEqual(readNotes(dir).map((n) => n.id), ["staged", "real"]);
  const stats = buildIndex(dir);
  assert.equal(stats.notes, 2);
  const r = queryContext(dir, "real staged");
  assert.deepEqual(r.notes.map((n) => n.id).sort(), ["real", "staged"]);
});

test("W-6: a vault path that is a regular file falls back to project-only context", () => {
  const dir = tempDir();
  initMemory(dir);
  const vaultFile = join(dir, "vaultfile.txt");
  writeFileSync(vaultFile, "not a directory\n");

  const direct = captureWarnings(() => readVaultNotes(vaultFile));
  assert.deepEqual(direct.result, []);
  assert.match(direct.messages.join("\n"), /not a directory/);

  const ctx = captureWarnings(() => queryContext(dir, "project", { vaultDir: vaultFile }));
  assert.ok(ctx.result.notes.length >= 1, "project notes still returned");
  assert.ok(ctx.result.notes.every((n) => n.source !== "vault"), "no vault notes in the result");
});

test("N-2: an oversized best note is truncated to the context budget, with a visible marker", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  writeFileSync(join(mem, "big.md"), "# Big\n\nalpha " + "x".repeat(205_000) + "\n");
  const r = queryContext(dir, "alpha", { budget: 100 });
  assert.equal(r.notes.length, 1, "the best note is still emitted");
  assert.equal(r.notes[0].truncated, true);
  assert.match(r.notes[0].text, /\[…truncated to fit the context budget\]/);
  // Budget + a small allowance for the marker/header overhead only.
  assert.ok(r.totalTokens <= 100 + 30, `totalTokens ${r.totalTokens} must stay at the budget, not ~51k`);
});

test("N-3: returned seeds are capped while the total match count is preserved", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(mem, { recursive: true });
  for (let k = 0; k < 60; k++)
    writeFileSync(join(mem, `note-${String(k).padStart(2, "0")}.md`), `# Note ${k}\n\nalpha match\n`);
  const r = queryContext(dir, "alpha", { budget: 2000 });
  assert.ok(r.seeds.length <= 20, `seeds capped, got ${r.seeds.length}`);
  assert.equal(r.totalSeeds, 60, "totalSeeds reports every match");
});

test("Suggestion 8: dot-folders inside memory/ are not stages — .trash notes stay deleted", () => {
  const dir = tempDir();
  const mem = join(dir, "memory");
  mkdirSync(join(mem, ".trash"), { recursive: true });
  writeFileSync(join(mem, ".trash", "old.md"), "# Old\n\nDeleted note.\n");
  writeFileSync(join(mem, "keep.md"), "# Keep\n\nKept note.\n");
  assert.deepEqual(readNotes(dir).map((n) => n.id), ["keep"]);
});

test("queryContext bridges into the vault read-only; project notes shadow vault notes", () => {
  const dir = tempDir();
  initMemory(dir); // project + decisions
  writeFileSync(
    join(dir, "memory", "auth-flow.md"),
    "# Auth Flow (project)\n\nProject-side auth session notes.\n"
  );
  buildIndex(dir);
  const vault = tempDir();
  mkdirSync(join(vault, "Areas"), { recursive: true });
  writeFileSync(join(vault, "Areas", "jwt-deep-dive.md"), "# JWT Deep Dive\n\nEverything about JWT token signing and auth verification.\n");
  writeFileSync(join(vault, "auth-flow.md"), "# Auth Flow (vault copy)\n\nVault-side shadowed note.\n");
  writeFileSync(join(vault, "gardening.md"), "# Gardening\n\nTomatoes and watering schedules.\n");
  const before = readdirSync(vault).sort();
  const r = queryContext(dir, "jwt auth token", { vaultDir: vault });
  const jwt = r.notes.find((n) => n.id === "jwt-deep-dive");
  assert.ok(jwt, "vault note retrieved");
  assert.equal(jwt.source, "vault");
  assert.equal(jwt.path, "Areas/jwt-deep-dive.md");
  const auth = r.notes.find((n) => n.id === "auth-flow");
  assert.equal(auth.title, "Auth Flow (project)", "project note shadows the vault copy");
  assert.equal(auth.source, undefined);
  assert.ok(!r.notes.some((n) => n.id === "gardening"), "unrelated vault note excluded");
  // Read-only: nothing was written into the vault.
  assert.deepEqual(readdirSync(vault).sort(), before);
});
