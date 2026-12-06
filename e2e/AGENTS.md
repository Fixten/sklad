<!-- agent-md-sync: max-lines=60 -->

# e2e

Playwright Test suite driving the real frontend + backend in a browser (`e2e` workspace package).
Started from root with `pnpm e2e` / `pnpm e2e:ui`; intentionally **not** in `fullcheck`, no CI.

## Conventions

- `.env.e2e` (root, committed) is the single source of e2e env; `playwright.config.ts` loads it with
  dotenv, so both spawned servers inherit `NODE_ENV=test` / `BACKEND_PORT`.
- `webServer` boots both through their dotenv-free `server:e2e` scripts: backend
  `tsx src/test/e2eServer.ts`, frontend `build:e2e` (`vite build --mode e2e --outDir dist-e2e`) then
  `vite preview --outDir dist-e2e --port 5273 --strictPort`. `server.js`/`dist` are production-only;
  e2e serves a prebuilt bundle from `dist-e2e`, so lazy routes don't pay dev-server transforms.
- Backend `server:e2e` reuses `src/test/e2eSetup.ts#bootstrap` (in-process migrate + all features)
  then listens; `NODE_ENV=test` → in-memory SQLite and silenced logs.
- Ports isolated from dev: backend `1200`, frontend `5273`. Serial run (`workers: 1`). Before starting
  e2e, check for an active run (`pgrep -af "playwright test"` or `ss -ltnp` for `1200`/`5273`) and
  wait: `reuseExistingServer: false` fails on busy ports, and concurrent runs distort timings into
  flaky failures. Never kill another agent's processes.
- Use `127.0.0.1`, **not `localhost`**, in the Playwright `request` fixture: under WSL
  `APIRequestContext` hangs on `localhost` (hits the request timeout) while `127.0.0.1`/`[::1]`
  answer in ~10ms. Chromium (`page.goto`) is unaffected.

## Test design

- One test checks one behavior/scenario. Keep tests small and focused.
- No "full flow", "everything works", or multi-feature journey tests. Split into separate tests.
- Seed preconditions through the API; use the UI for the behavior under test.
- If a test grows long or asserts unrelated things, split it before adding more.
