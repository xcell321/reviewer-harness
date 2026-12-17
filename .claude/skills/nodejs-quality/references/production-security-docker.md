# Node.js quality — production, security, Docker, and gaps

Moved out of SKILL.md unchanged.

### Production — ship it right
34. **Delegate CPU-heavy work to a reverse proxy — never do it in Node.** Gzip, SSL termination, static files, throttling: nginx/HAProxy/cloud services. Node's single thread doing infrastructural work starves application code. Same for frontend assets: serve them from nginx/S3/CDN (exception: server-side rendering).
*Source: goldbergyoni/nodebestpractices — `sections/production/delegatetoproxy.md` (§5.3) + `sections/production/frontendout.md` (§5.11)*

35. **Lock dependencies and install with `npm ci`.** Commit `package-lock.json` (exact versions, `--save-exact`) so every environment runs identical code; `npm ci` fails on package.json/lockfile mismatch and wipes `node_modules` first, while `npm install` silently drifts. Otherwise QA approves one version and production runs another.
*Source: goldbergyoni/nodebestpractices — `sections/production/lockdependencies.md` (§5.4) + `sections/production/installpackageswithnpmci.md` (§5.19)*

36. **Guard uptime with the right tool for the host — one layer only.** Bare metal: PM2 or systemd (restart on failure, clustering). Docker/Kubernetes/ECS: let the orchestrator restart and relocate — adding PM2 inside hides failures from the platform so it can't mitigate. Never stack cluster managers, Docker, and PM2 together.
*Source: goldbergyoni/nodebestpractices — `sections/production/guardprocess.md` (§5.5) + README §8.3 (`sections/docker/restart-and-replicate-processes.md`)*

37. **Utilize all CPU cores.** A naive Node deploy uses 1 of 4+ cores (~25% of the machine). Bare metal: Node `cluster` module or PM2 to spawn a process per core; orchestrated: replicate instances (the platform won't verify core usage for you).
*Source: goldbergyoni/nodebestpractices — `sections/production/utilizecpu.md` (§5.6)*

38. **Write production-ready code from day 1: twelve-factor, no env-branching in tests, `--trace-sync-io`.** Follow the twelve-factor guide; make dev match prod (docker-compose) and run the same code in tests — never `if (isTest)` branches. Use `--trace-sync-io` to find sync APIs on the request path. (Statelessness, caching, memory, logging, and error strategy are covered by `system-design` / the DevOps Basics section below / the error-handling rules above — this rule is the twelve-factor + dev-prod parity + sync-IO detection core of §5.9.) **Note:** README §4.8 (production-like e2e env) is flagged incomplete by the repo itself ("Missed -continue here, needs content") — the docker-compose guidance above is the repo's own §5.9 wording.
*Source: goldbergyoni/nodebestpractices — `sections/production/productioncode.md` (§5.9) + README §4.8 (incomplete in source — flagged honestly)*

39. **Pin the runtime: same Node version everywhere, LTS only, `NODE_ENV=production`.** One version across dev, CI, and prod (nvm/Volta/`.nvmrc`, Dockerfile, CI file); LTS releases (even versions) get ≥18 months of security/bug fixes, Current does not. Set `NODE_ENV=production` — libraries like Express change behavior (caching, diagnostics) based on it, and omitting it can badly degrade performance.
*Source: goldbergyoni/nodebestpractices — `sections/production/setnodeenv.md` (§5.15) + `sections/production/LTSrelease.md` (§5.17) + README §4.4*

40. **Design automated, atomic, zero-downtime deployments.** Many small automated deploys (Docker + CI) beat rare big manual ones: no manual steps, no downtime. Long scary deployments → fewer deployments → fewer features and more risk per deploy.
*Source: goldbergyoni/nodebestpractices — README §5.16 (no section file)*

41. **Log to stdout/stderr only — never hard-code a log destination.** The execution environment (container/orchestrator) routes the stream to Splunk/Elasticsearch/etc. If the app logs straight to a remote store, crash-time logs that explain the problem never arrive, and changing destinations requires a code change and deploy.
*Source: goldbergyoni/nodebestpractices — `sections/production/logrouting.md` (§5.18)*

### Node-specific security extras
42. **Enforce security lint rules** (`eslint-plugin-security`, plus git hooks like pre-commit secret scans). The linter catches `eval`, child-process use, and variable-based `require()` while code is being written — cheap in dev, expensive in production.
*Source: goldbergyoni/nodebestpractices — `sections/security/lintrules.md` (§6.1)*

43. **Limit request payload size at the edge or in middleware.** A huge JSON body makes the single thread work hard per request — a cheap DoS with few requests. Cap body size via reverse proxy/firewall or `body-parser` limits.
*Source: goldbergyoni/nodebestpractices — `sections/security/requestpayloadsizelimit.md` (§6.14)*

44. **Never `eval`, `new Function`, or pass dynamic code to `setTimeout`/`setInterval` — and never `require()`/import a path built from user input.** Evaluated user input = arbitrary code execution on the server. The same ban extends to `fs.readFile()` and any sensitive resource access with dynamic user-supplied paths. `eslint-plugin-security` catches both patterns.
*Source: goldbergyoni/nodebestpractices — `sections/security/avoideval.md` (§6.15) + `sections/security/safemoduleloading.md` (§6.17)*

45. **Never hand-roll regex on user input — use validator.js or check with safe-regex.** One crafted input can block the event loop for seconds (a 10-word validation once blocked it for 6s; `moment` had a ReDoS CVE in 2017). ReDoS is a single-thread DoS.
*Source: goldbergyoni/nodebestpractices — `sections/security/regex.md` (§6.16)*

46. **Run untrusted/plugin code in a sandbox.** Isolate dynamically loaded code (plugins, loaders) via a dedicated child process (with time limits and crash recovery), a serverless function, or a sandbox package — otherwise a malicious plugin can infinite-loop, exhaust memory, or read `process.env` secrets.
*Source: goldbergyoni/nodebestpractices — `sections/security/sandbox.md` (§6.18)*

47. **Avoid child processes; when unavoidable, use `execFile` and sanitize input.** `exec` with shell expansion + unsanitized user input = remote command execution / shell injection / data loss. `execFile` runs one command with arguments and no shell expansion.
*Source: goldbergyoni/nodebestpractices — `sections/security/childprocesses.md` (§6.19)*

48. **Protect the npm supply chain: enable 2FA on npm/Yarn and never publish secrets.** A hijacked maintainer password lets an attacker inject malicious code into widely-installed packages (the eslint incident). Use `.npmignore` or the `package.json` `files` allowlist so secrets never reach the registry.
*Source: goldbergyoni/nodebestpractices — README §6.21 + `sections/security/avoid_publishing_secrets.md` (§6.25)*

49. **Validate redirect targets — never redirect to user-supplied URLs unchecked.** Unvalidated redirects enable phishing (crafted links posted on forums/social media that look like your domain) and credential theft.
*Source: goldbergyoni/nodebestpractices — `sections/security/saferedirects.md` (§6.24)*

50. **Import built-ins with the `node:` protocol** (`import { createServer } from "node:http"`). Without the prefix, a typo (`event` instead of `events`) can resolve to a malicious typosquat package. Enforce with the `prefer-node-protocol` ESLint rule.
*Source: goldbergyoni/nodebestpractices — README §6.27 (no section file)*

### Docker extras
51. **Use multi-stage builds.** Build in one stage (dev deps, build tools), copy only production artifacts (`dist/`, `package.json`, lockfile) into a slim runtime stage, then `npm ci --production`. Build-only tools carry vulnerabilities and build-time secrets that must never ship.
*Source: goldbergyoni/nodebestpractices — `sections/docker/multi_stage_builds.md` (§8.1)*

52. **Let the orchestrator replicate and restart — don't run PM2/cluster inside containers.** Kubernetes/ECS knows placement, spread, and crash relocation; an in-container process manager hides failures from it (a crashing container gets restarted in place instead of relocated to a roomy instance).
*Source: goldbergyoni/nodebestpractices — `sections/docker/restart-and-replicate-processes.md` (§8.3)*

53. **Keep secrets and dev files out of the image: `.dockerignore` + no build-time secrets.** `.dockerignore` must exclude `.env`, `.aws`, `.npmrc`, and dev artifacts (also speeds builds; copy explicitly, never `COPY . .` blindly). Never pass secrets as build args — they persist in image history; use multi-stage copy-and-delete or Docker BuildKit secrets, which leave zero trace.
*Source: goldbergyoni/nodebestpractices — `sections/docker/docker-ignore.md` (§8.4) + `sections/docker/avoid-build-time-secrets.md` (§8.11)*

54. **Strip everything the runtime doesn't need.** Install dev deps for build/test, then ship production-only (`npm ci --production` in the final stage) — dev packages have hosted real breaches (eslint-scope). Also delete the npm cache after install (`npm cache clean`) — it duplicates dependencies and adds 10–50% image weight on an immutable image that will never install again.
*Source: goldbergyoni/nodebestpractices — `sections/docker/install-for-production.md` (§8.5) + `sections/docker/clean-cache.md` (§8.13)*

55. **Set memory limits in BOTH Docker and V8.** Docker limit = placement decisions and protecting neighbors; `--max-old-space-size` slightly below the container limit = GC starts on time. Without the V8 flag, Node under-utilizes the container and can crash at ~50–60% of host memory. (The DevOps Basics section below, rule 9, covers the V8 flag alone; the Docker-side pairing is the new part.)
*Source: goldbergyoni/nodebestpractices — `sections/docker/memory-limit.md` (§8.7)*

56. **Order Dockerfile layers for caching: least-changed on top, app code at the bottom.** Dependencies first, source last — then a tiny code change rebuilds nearly instantly instead of reinstalling everything.
*Source: goldbergyoni/nodebestpractices — `sections/docker/use-cache-for-shorter-build-time.md` (§8.8)*

57. **Pin an explicit image reference — never `latest`.** Use a versioned tag or, for determinism, a SHA256 digest. `latest` can silently deploy a breaking base-image change into production.
*Source: goldbergyoni/nodebestpractices — `sections/docker/image-tags.md` (§8.9)*

58. **Scan the final image, not just dependencies.** Image scanners check OS binaries too (OpenSSL, tar) — clean app code can still ship hacked via a vulnerable system binary. Run it as the last step before deployment, ideally in CI.
*Source: goldbergyoni/nodebestpractices — `sections/docker/scan-images.md` (§8.12)*

59. **Lint the Dockerfile** (e.g. hadolint). A linter catches root-as-production-user, unknown-source base images, and other best-practice violations before they ship.
*Source: goldbergyoni/nodebestpractices — `sections/docker/lint-dockerfile.md` (§8.15)*

### Gaps the test found (added 2026-11-10 — the effectiveness test caught real code these rules did not cover)

60. **Always send a response — never leave a request hanging.** Every code path, success AND error, must end the HTTP response. A handler that returns without responding leaves the client waiting until it times out — from the user's side the app looks dead, and no error is ever logged. The centralized error handler (rule 3) exists precisely so every failure still produces a response.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/centralizedhandling.md` (§2.4) (the handler "will send a response") — the always-respond discipline itself is general practice, grounded in that rule*
*General practice: set server and request timeouts (e.g. `server.timeout`, per-route timeouts) so a hung handler fails loudly with a 503 instead of hanging forever — the repo has no timeout rule of its own.*

61. **Keep functions small — one job per function.** A function you cannot describe in one sentence is too big: split it until each piece does one thing. Giant functions hide bugs, cannot be unit-tested in isolation, and make every change risky.
*Source: NOT in nodebestpractices — labeled general practice. Cross-reference: `ub-mode` (CRAP < 10 per function, "one decision lives in one place").*

62. **No magic numbers — name every constant.** A bare `86400000` or `3` in code means nothing to the next reader and breaks silently when the value must change in one place but not another. Give it a named constant (`const MS_PER_DAY = 86_400_000`) at the top of its scope — the same discipline as rule 19's `MS_PER_DAY` example.
*Source: goldbergyoni/nodebestpractices — `sections/codestylepractices/eslint_prettier.md` (§3.1) (run ESLint; enable the `no-magic-numbers` rule) — the named-constants discipline itself is general practice.*

### Also apply (general practice — NOT in the repo, labeled honestly)
- **CI/CD:** the repo has no CI section (its `citools.md` exists only in translations; `bumpversion.md` is an empty stub — "Title here", "Text", "code here"). Automate typecheck → lint → test → build on every push; red build blocks the merge. See the DevOps Basics section below ("Also apply") for the same guidance.
- **Rate limiting:** lives in `api-security` rule 8 (repo §6.2) — not re-distilled here.
- **Caching patterns:** live in the Backend Performance section below, rules 3–4 — not re-distilled here.
- **Twelve-factor + memory/leak testing:** the repo's §5.9 points at the twelve-factor guide and at testing memory/leaks during development — treat as pointers to `system-design` and the DevOps Basics section below, not standalone rules.
