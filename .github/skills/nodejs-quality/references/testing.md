# Node.js quality — testing

Moved out of SKILL.md unchanged.

### Testing
25. **Write API (component) tests first — before unit tests.** API tests are the easiest to write and give more coverage than unit tests (even codeless via Postman). Only after API coverage exists, add unit, DB, and performance tests. Unit-test-only suites commonly reach ~20% system coverage after long effort.
*Source: goldbergyoni/nodebestpractices — README §4.1 (no section file)*

26. **Name every test in 3 parts and structure it AAA.** Name: (1) unit under test, (2) scenario, (3) expected result — e.g. "When no price is specified, then the product status is pending approval". Body: Arrange (setup), Act (one line executing the unit), Assert (one line checking the result). A failing test name must explain the failure without reading the test code.
*Source: goldbergyoni/nodebestpractices — `sections/testingandquality/3-parts-in-name.md` (§4.2) + `sections/testingandquality/aaa.md` (§4.3)*

27. **Each test adds and acts on its own DB rows — no global fixtures/seeds.** Shared seed data couples tests: one test mutating a row breaks another that assumed it. Seed only the read-only query suites if performance forces a compromise.
*Source: goldbergyoni/nodebestpractices — `sections/testingandquality/avoid-global-test-fixture.md` (§4.5)*

28. **Tag tests so subsets can run alone** (`#cold`, `#api`, `#sanity`; e.g. `mocha --grep 'sanity'`). Fast smoke/IO-less tests run on every save; full e2e runs on pull requests. Running the whole suite (dozens of DB queries) on every small change is so slow developers stop running tests.
*Source: goldbergyoni/nodebestpractices — README §4.6 (no section file)*

29. **Measure coverage and fail the build below a threshold.** Coverage (Istanbul/NYC) is free, shows coverage drops, and exposes wrong test patterns — e.g. uncovered `catch` clauses mean only happy paths are tested.
*Source: goldbergyoni/nodebestpractices — README §4.7 (no section file)*

30. **Refactor regularly with static analysis in CI.** SonarQube/Code Climate find cross-file smells ESLint can't (duplication, complexity), track history, and fail the build on new smells. Linting checks style in one file; static analysis checks quality across files.
*Source: goldbergyoni/nodebestpractices — `sections/testingandquality/refactoring.md` (§4.9)*

31. **Mock external HTTP services (nock/Mock-Server) and test middleware in isolation.** Intercept outgoing requests to simulate errors, delays, and timeouts — hitting real services makes tests slow, flaky, and happy-path-only. Compensate with a few contract/e2e tests so drift isn't missed. Middleware affects most requests but tests as a pure function: invoke it with mocked `{req, res}` (node-mocks-http) and assert the status/behavior.
*Source: goldbergyoni/nodebestpractices — `sections/testingandquality/mock-external-services.md` (§4.10) + `sections/testingandquality/test-middlewares.md` (§4.11)*

32. **Fixed port in production, randomized (ephemeral, port 0) in testing.** Tests start the server in-process; parallel test runners collide on a fixed port. Port 0 lets the OS assign a free one.
*Source: goldbergyoni/nodebestpractices — `sections/testingandquality/randomize-port.md` (§4.12)*

33. **Test all five outcomes of every flow:** (1) the response (data, schema, HTTP status), (2) the new state (was the DB actually updated?), (3) outgoing calls (SMS/email/payment), (4) messages placed on queues, (5) observability (error logged, metric fired). Asserting only the response misses silent persistence and integration failures.
*Source: goldbergyoni/nodebestpractices — `sections/testingandquality/test-five-outcomes.md` (§4.13)*
