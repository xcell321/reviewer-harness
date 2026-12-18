# Scale limit

Claude Code, Gemini, OpenCode, and Cline load skills lazily: their instruction files carry a name-only index and each playbook lives in `.claude/skills/<name>/SKILL.md` (Claude), the shared `.agents/skills/<name>/SKILL.md` (Gemini/OpenCode), or `.cline/skills/<name>/SKILL.md` (Cline). Measured today (41 skills, 789,522 bytes of skill source; inlined file was 704,057 bytes): `CLAUDE.md` is **2,796 bytes**, `GEMINI.md` is **2,790 bytes**, and `.clinerules` is **2,789 bytes** — down from about **704 KB** when every skill was inlined. The binding constraint is the AI runtime's context window, not disk.

**Target ceiling the project accepts: total generated output ≤ 10 MB, and no single instruction file larger than 1 MB** — at today's skill sizes, the 1 MB per-file ceiling binds first, at roughly 1.6× today's skills (≈ 67 skills). Two cheap wins already reduce the amplification: shared bundle directories are written once (Freebuff + Antigravity share `.agents/skills`), and each skill's content is built once per `sync` run instead of once per runtime.

Beyond that ceiling, the fix is a re-architecture (summaries + lazy-loading skills on demand) — that is **out of scope** for this fix; nothing here shrinks the files, it only documents the limit and the ceiling.
