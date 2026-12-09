# Testing

- Unix principle applied to tests: one test, one behavior, one reason to fail.
- Less is more: the cheapest test that catches the bug wins. Smaller/lighter tests are always preferable.
- A test suite is not a requirement. Delete or refactor tests that are slow, duplicate coverage, or no longer match docs/behavior.
- Do not compensate for a heavy test with more time, retries, or waits. Reduce its scope or move logic out.

## Choosing a layer

- **Unit** (`*.test.ts`, node) is the default. Use for pure logic: schemas, mappers, validators, formatters, derived values, API DTO construction. If a hook or component contains such logic, extract it into a pure function and unit-test it — that removes browser load instead of adding timeouts. Example: `toSupplyBatchDto` was pulled out of `useSupplyCreateSubmit`, and the two-row browser flow that only proved the request body was deleted.
- **Snapshot** (`toMatchSnapshot` / `toMatchInlineSnapshot`) for stable structures: DTOs, response shapes, generated maps. Keep the value small and intentional. Snapshots assert structure, not behavior; do not snapshot large DOM trees.
- **VRT** (`*.vrt.test.tsx`) for purely visual rendering: layout, typography, states with no interaction. Screenshots are committed (`-chromium-linux`); regenerate with `vrt:update` on the target environment. No behavior assertions here.
- **Browser** (`*.browser.test.tsx`) for a small interaction with a specific component: does clicking, focusing, typing, or validation produce the expected UI state or request? Real DOM, real events, stubbed API. One component, one behavior, few actions. No multi-page flows, no real backend, no test of every field combination.
- **E2E** (`e2e/tests/*.spec.ts`) for the baseline flow across the real frontend and backend: the main happy path and one critical failure path per feature. Seed preconditions through the API; use the UI only for the behavior under test. Not for variants, edge cases, or full journeys.
- Frontend tests use stubs and prove UI/module behavior; e2e proves integration with a real backend. If the backend is irrelevant to the behavior, do not use e2e.
- Everything else is unit.

## Cost

- Unit and snapshot: milliseconds. VRT: browser render plus screenshot. Browser: every click or fill is a real Chromium action (~80–200ms, more under load), so a 15-action test costs 2–3s and becomes flaky on a busy machine. E2E: seconds per test plus the frontend build.
- Budget actions in browser tests. If reaching the state under test takes many interactions, seed it through fixtures/draft/defaults, or extract the logic and assert it in a unit test.
- Do not repeat the same assertion across layers. A DTO mapping proven in a unit test should not be re-proven by driving a browser form or an e2e flow.

## Browser tests

- Explicit imports; `render()` returns a Promise; use `stubRoutes`/`apiStub` fixtures, never `vi.mock` a `*.api.ts`.
- Isolate `localStorage` and stub globals per test; `afterEach` asserts there were no unhandled requests.
- Use locator auto-wait, not sleeps or ad-hoc timing hacks. Navigation is not the behavior under test in a component test: assert that a link points to the expected target (`href`/route), not what the destination renders. Do not mount destination pages or the app layout just to observe a URL change.
- Browser project runs with `maxWorkers: 2` and a 5s `testTimeout`. If a test needs more time, shorten it rather than raising the budget.

## E2E

- Frontend is served from a prebuilt `dist-e2e` via `vite preview`; backend uses the in-memory e2e server. Do not rely on dev-server module transforms.
- Serial (`workers: 1`), `reuseExistingServer: false`. Before starting, check no run is active (`pgrep -af "playwright test"` or ports `1200`/`5273`) and wait; never kill another agent's process.
- Use `127.0.0.1`, not `localhost`, in the `request` fixture (WSL `localhost` hangs).
- Keep the baseline flow small; push repetitive cases down to browser or unit tests.
- A URL change is not UI readiness here either; after navigating, assert a destination element.

## Heavy runs

- Run browser, VRT, and e2e one at a time, standalone. Unit, lint, and typecheck may batch together, but never during a heavy run. Check that no orphan servers are left afterwards.

## Tests failing under load

- Investigate before changing the timeout: is the test too heavy, is its setup heavy, does it duplicate another test, does it provide real value, does it do too many things, or can it be moved to another layer (unit, snapshot, VRT, browser, e2e)?
- If a refactor is possible, present the problem and the proposed solution to the user before implementing it.
- If no refactor is possible, or it would significantly downgrade test quality, notify the user and explain why. Do not silently add time, retries, or waits.
