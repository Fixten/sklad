<!-- agent-md-sync: max-lines=30 -->

# Project overview

pnpm monorepo in TypeScript, three packages: `frontend`, `backend`, and `e2e` (Playwright Test;
see `e2e/AGENTS.md`). Root scripts are thin `pnpm --filter <pkg>` delegates.

# Docs

`docs/INDEX.md` is the entry point. Read [doc authority](docs/INDEX.md#doc-authority) before
treating a doc as a requirement: PRD/tech docs bind; UX docs are flow guides, not exact UI specs.
When code conflicts with a binding doc, change the code. Design might be the source of truth for
docs and dictate changes.

# Code style

- Do not use comments in code unless there is extraordinary behavior that is difficult to understand from the code, such as a side effect caused by another component.
- Preffer immutable structures and vars where possible.
- Preffer to declare entities before the first consumtion

# Rules

- User may make changes between your edits, do not revert them.
- Make issue explanations short and simple. Provide high level description which is easy to understand, if detailed technical explanation seems important - suggest to user further explanation.
- Chages to the docs should always be motivated by desision\design\new task implementation.
- Use command from package.json files for tsc\linting\test, never emit tsc results into project's source files.
- Run heavy test commands one at a time, standalone: no other commands in parallel. Heavy = frontend browser tests, frontend VRT, Playwright e2e, e2e backend tests. Unit/lint/typecheck may batch together, but never during a heavy run.
- make sure there are no orphant servers left are testing is done.

# Skills

- When running impeccable always work in frontend package.
