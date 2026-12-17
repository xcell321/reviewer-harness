# Node.js quality — error handling

Moved out of SKILL.md unchanged.

### Error handling — the biggest gap
1. **Use async/await (or promises) for async errors — never callbacks.** Callbacks force error checks everywhere, nest deeply, and break try/catch flow. Async/await gives one try/catch for the whole chain plus `finally` for cleanup.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/asyncerrorhandling.md` (README §2.1)*

2. **Throw one AppError type with name, HTTP code, and an `isOperational` flag — never strings, never a different class per error.** Throwing a string loses the stack trace; many error classes add nothing over one class with properties. Mark operational errors (known, understood — e.g. invalid input, failed HTTP call) `isOperational: true`; programmer errors (bugs — reading undefined, leaking pool) are unmarked and must crash the process, because the app may be in an inconsistent state.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/useonlythebuiltinerror.md` (§2.2) + `sections/errorhandling/operationalvsprogrammererror.md` (§2.3)*

3. **Handle errors in one centralized handler object — never inside middleware.** The middleware only catches and forwards; the handler logs, fires metrics (Prometheus/CloudWatch/Sentry), and decides crash-vs-respond. Otherwise request errors, startup errors, cron-job errors, and queue-consumer errors each get handled differently.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/centralizedhandling.md` (§2.4)*

4. **Document API errors in OpenAPI/Swagger (or GraphQL schema).** State every error status up front (e.g. 409 when the name already exists) so callers can render the right UX. A caller that doesn't know what errors can happen cannot be correct except by accident.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/documentingusingswagger.md` (§2.5)*

5. **Subscribe to `uncaughtException` and `unhandledRejection`; crash on untrusted errors, log-and-continue on operational ones.** A promise rejection without `.catch` vanishes silently — the `unhandledRejection` handler is the safety net. On `uncaughtException`, run the centralized handler, then `process.exit(1)` unless the error is trusted/operational; run under a restarter (PM2/systemd/Kubernetes) so the crash restores clean state. **Security note:** never let invalid user input crash the process — validate first and wrap all routes with a catch, or an attacker can DoS you by sending the same crashing request repeatedly; alert at critical severity on every crash.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/shuttingtheprocess.md` (§2.6) + `sections/errorhandling/catchunhandledpromiserejection.md` (§2.10) + README §6.23*

6. **Use a mature logger (Pino), never `console.log`.** Log frequently at levels (debug/info/error), with JSON context objects, and query/filter logs with the logger's API or a log viewer. (JSON structured format itself is covered by the DevOps Basics section below, rule 8 — this rule is about the logger choice.)
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/usematurelogger.md` (§2.7)*

7. **Test error flows, not just happy paths.** Assert that the right exception type is thrown, that the API returns the right HTTP error code, and that the logger records the mandatory fields (name, status, stack, message) on failure. Also test that uncaught exceptions reach the logger.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/testingerrorflows.md` (§2.8)*

8. **Fail fast: validate arguments at the top of every function with a dedicated library (Joi/Zod/validator).** Missing or wrong-typed arguments cause hidden bugs far from the cause (e.g. a forgotten `discount` param silently redirecting a user). Assertions come first, logic second.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/failfast.md` (§2.11)*

9. **Always `return await` a promise before returning it, and declare the returning function `async`.** Without `await`, the caller function disappears from the stack trace (V8's zero-cost async stack traces only extend the chain on `await`), leaving a partial trace. The microtask cost of one extra `await` is negligible next to network/DB latency.
*Source: goldbergyoni/nodebestpractices — `sections/errorhandling/returningpromises.md` (§2.12)*

10. **Subscribe to the `'error'` event on EventEmitters and streams — try/catch cannot catch them.** Emitters (DB connections, message queues) throw outside try/catch; an unhandled emitter error crashes the process, or worse leaves it alive as a zombie with a key function dead. For EventTargets (web-standard emitters) there is no `'error'` event — errors land on the global handler, so at least decide crash-vs-continue there. Also set `{captureRejections: true}` so errors from async event handlers are caught.
*Source: goldbergyoni/nodebestpractices — README §2.13 (no dedicated section file exists for 2.13 — README is the only source)*
