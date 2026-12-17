# Node.js quality — project structure and code style

Moved out of SKILL.md unchanged.

### Project structure
11. **Structure by business components, not by technical role.** Root folders per domain (`orders/`, `users/`, `payments/`), each self-contained with its own API, logic, data access, and tests; other components consume it only through its public interface. Never group by role (`controllers/`, `services/`, `models/`) — that produces a spaghetti monolith where every change can affect anything.
*Source: goldbergyoni/nodebestpractices — `sections/projectstructre/breakintcomponents.md` (§1.1)*

12. **Layer each component in 3 tiers: entry-points → domain → data-access.** Entry-points adapt the payload (HTTP, queue, cron) and call the domain; domain holds pure logic on plain JS objects, never `req`/`res`; data-access talks to the DB behind a repository interface. Never pass web objects into the domain layer — it blocks reuse by tests, jobs, and queues.
*Source: goldbergyoni/nodebestpractices — `sections/projectstructre/createlayers.md` (§1.2)*

13. **Wrap shared utilities as their own npm packages.** Put reusable modules in `libraries/<name>/` with their own `package.json` (main/exports = public interface), consumable via npm link, ts-paths, or a private registry. This stops clients coupling to a module's internals and makes the utility replaceable later. Wrap third-party utilities too, so swapping the library touches one place.
*Source: goldbergyoni/nodebestpractices — `sections/projectstructre/wraputilities.md` (§1.3)*

14. **Use environment-aware, secure, hierarchical config.** Combine config files with env-var overrides; keep secrets out of committed code; group keys hierarchically; validate at startup and fail fast if a required variable is missing (e.g. convict, zod, env-var). Never let the app start, persist data, and only then discover a mandatory key is absent.
*Source: goldbergyoni/nodebestpractices — `sections/projectstructre/configguide.md` (§1.4)*

15. **Choose the framework on consequences, not hype.** Express = unmatched ecosystem but minimal (web server only, no native async-await, barely maintained); Nest.js = batteries-included/OOP, best for large apps that can't split into small components, but heavy and opinionated; Fastify = recommended for reasonably-sized components/microservices built on plain Node mechanics. Compare the top 4 (Nest, Fastify, Express, Koa) before committing.
*Source: goldbergyoni/nodebestpractices — `sections/projectstructre/choose-framework.md` (§1.5)*

16. **Use TypeScript for type safety — sparingly.** Type the variables and function return types; avoid its ~50 advanced keywords and OOP constructs (abstract classes, namespaces) unless a real need arises. Research shows types catch ~15–20% of bugs; the other ~80% need tests. Over-sophisticated typing increases complexity, which itself breeds bugs.
*Source: goldbergyoni/nodebestpractices — `sections/projectstructre/typescript-considerations.md` (§1.6)*

### Code style
17. **Run ESLint + Prettier, plus Node-specific ESLint plugins** (eslint-plugin-node, eslint-plugin-security, eslint-plugin-mocha/jest). ESLint catches real anti-patterns (e.g. throwing unclassified errors); Prettier owns formatting. Node plugins catch Node-only faults like `require(variable)` paths that let attackers execute arbitrary scripts. Put the opening brace on the same line and let the formatter own semicolons — ASI pitfalls (e.g. a line starting with `[` or `(` joining the previous statement) cause real syntax errors.
*Source: goldbergyoni/nodebestpractices — `sections/codestylepractices/eslint_prettier.md` (§3.1–3.2) + README §3.3–3.4*

18. **Name every function, including closures and callbacks.** Anonymous functions are invisible in memory snapshots and profilers; named functions make production debugging possible.
*Source: goldbergyoni/nodebestpractices — README §3.5 (no section file)*

19. **Follow naming conventions: `lowerCamelCase` for variables/functions, `UpperCamelCase` for classes, `UPPER_SNAKE_CASE` for globals/statics.** Descriptive but short. The convention is what lets a reader tell a class (needs instantiation) from a plain function at a glance.
*Source: goldbergyoni/nodebestpractices — README §3.6 (no section file)*

20. **Prefer `const`, then `let`, never `var`.** `const` prevents reusing one variable for different purposes; `let` is block-scoped for genuine reassignment; `var` is function-scoped and obsolete in ES6.
*Source: goldbergyoni/nodebestpractices — README §3.7 (no section file)*

21. **Require modules at the top of the file, never inside functions.** Top-level requires make dependencies visible at a glance, fail fast at startup if a module or its dependency throws, and avoid blocking requests with synchronous loads at critical moments.
*Source: goldbergyoni/nodebestpractices — README §3.8 (no section file)*

22. **Give every module/folder an explicit entry point.** `index.js` re-exporting the public API, `package.json` `main`, or ESM `exports` — clients must never deep-import internal files. The entry point is the public contract; internals can change without breaking callers.
*Source: goldbergyoni/nodebestpractices — README §3.9 (no section file)*

23. **Use `===`, never `==`.** `==` coerces types (`0 == ""` is true, `false == "0"` is true); `===` requires the same type. Coercion bugs are silent.
*Source: goldbergyoni/nodebestpractices — README §3.10 (no section file)*

24. **Never put side effects outside functions.** No network/DB calls at module top level — they run the moment another file requires the module, before the framework, env vars, and monitoring are initialized, and they can't be mocked in tests. Put them in explicitly-called functions; use a factory/revealing-module pattern if something must run at load.
*Source: goldbergyoni/nodebestpractices — README §3.13 (no section file)*
