---
name: epic-plan
description: Do not load.
---

# Epic Plan

Create an execution-ready plan for a Sklad product epic. Do not implement product code unless the user explicitly asks after planning.

## Input

- Required: epic number or epic file (for example `4` or `docs/product/epics/4-configure-labor-cost.md`).
- Optional: constraints, known decisions, or scope limits.

## 1. Gather context

Read in parallel:

- `docs/INDEX.md`; follow doc authority. PRD and tech docs are binding; UX behavior docs guide flow, not exact UI spec.
- Target epic: `docs/product/epics/<n>-*.md` and `docs/product/epics/INDEX.md`.
- Linked PRD chapters from the epic.
- Relevant sections of `docs/tech/data modeling.md` and `docs/tech/architecture.md`.
- Relevant UX behavior docs under `docs/product/ux/`.
- Root and package AGENTS: `AGENTS.md`, `backend/AGENTS.md`, `frontend/AGENTS.md`, `e2e/AGENTS.md` as applicable.
- For UI scope: `frontend/docs/code_style.md`, `frontend/docs/form_conventions.md`, `frontend/DESIGN.md`.
- Reference plans: `/home/fixten/.opencode/plan/epic2-supplies-frontend.md` and `/home/fixten/.opencode/plan/epic3-product-templates.md` (or closest existing epic plans).

Inspect the codebase baseline:

- Search backend/frontend/e2e/tests/flags/routes/schema/OpenAPI/generated schema for existing epic-related implementation.
- Identify what exists, what conflicts with docs, and what is missing.
- Note migration, spec generation, feature-flag, and test impact.

## 2. Analyze gaps

Build a concrete assessment before drafting:

- **Doc baseline**: binding requirements, invariants, ownership, contracts, cost/money rules, deletion/restore rules.
- **Code baseline**: implemented, partial/stub, mismatched, dead/todo areas.
- **Scope**: in scope for this epic; explicitly out of scope or owned by dependent epics.
- **Risks**: contract changes, migrations, defaults, precision/money conversion, flags, VRT/e2e determinism.

## 3. Ask clarifying questions

Ask only questions that materially change the plan. Do not guess when a decision affects contract, data model, or user-visible behavior.

Cover as needed:

- **Baseline posture**: audit/complete existing code vs rebuild; confirm docs/code style override existing code.
- **UX/product behavior**: flow, copy/language, input format, validation, empty/loading/error/success states.
- **Scope boundary**: included now vs deferred; extensibility expectations.
- **Contract/data**: API shape, defaults, naming, migration/backcompat, precision/money conversion.
- **Release**: feature flag enabled in this epic or later.
- **Design**: UX behavior doc first; separate `impeccable` pass in `frontend`; no separate design spec unless requested.
- **Verification**: unit/browser/VRT/e2e depth and any environment constraints.

## 4. Draft the plan

Use the same process rigor as existing epic plans. Prefer phase-based structure for cross-stack epics; step-based is acceptable for narrow frontend-only work.

Write the plan with these sections:

### Header

- Title: `# Implementation plan — Epic <N>: <Name>`
- Handoff sentence; docs-first ordering.
- `**Status:** DRAFT — awaiting user signoff before Phase 0 starts.`
- Sources table with authority and what each doc provides.

### Resolved decisions

- `D1...Dn` capturing user answers and key plan decisions.

### Standing rules — mandatory preamble for EVERY subagent brief

Include this block, adapted only when necessary:

1. Execute every coding task in a subagent; main session only plans, reviews, and updates the plan file.
2. Load and follow the `ponytail` skill (level full) for the whole task.
3. Read before writing: root `AGENTS.md`, touched package AGENTS; frontend work also reads `frontend/docs/code_style.md` and `frontend/docs/form_conventions.md`.
4. Inventory-first: search `src/components/ui/*`, `src/layout/*`, and sibling pages before new components; new components only for genuinely new structures near their consumer. Follow the reuse ladder in `code_style.md`.
5. Pages use `PageLayout`; all text via `Typography`; UI imports only through `@ui/*`, never `@base/*` from feature/page code.
6. `impeccable` runs inside the `frontend` package only.
7. Jest strips types without checking them; run `pnpm typecheck` after every backend change.
8. Docs/PRD/data model/code style override existing code. Do not preserve an existing implementation detail merely because it exists.

### Workflow — one phase at a time

Include this flow:

1. Main agent describes phase scope/blockers, asks important questions, waits for resolution.
2. Main agent dispatches one coding subagent with same model, full context, and standing rules.
3. Main agent dispatches a separate review subagent with `ponytail-review`, same model, context, and changed files.
4. Review checks plan, exit criteria, relevant behavior docs, and frontend docs where applicable.
5. Main agent verifies every finding against actual code; all valid findings, however small, are presented/fixed before verification is complete.
6. After exit criteria pass and no must-fix findings remain, main agent stops and reports scope delivered, files changed, test counts, review outcome, and risks. No next phase starts.
7. Next phase starts only after explicit user signoff and a commit of the current phase. Main agent commits; subagents never commit. Record commit hash/status in the plan before dispatching next phase.

### Plan body

- **0. Where the repo stands today**: backend/frontend/docs/config baseline, gaps, mismatches.
- **1. Scope**: in scope / out of scope.
- **2. Constraints / implementation notes**: contracts, data rules, money/precision, flags, conventions, migration/spec generation.
- **Phases/steps** covering all bases:
  - Docs/UX baseline: behavior doc, epic user stories, doc alignment.
  - Backend: audit/fix, contract, validation, migrations, tests, OpenAPI/spec/schema generation.
  - Frontend: plumbing, UI/forms/states, browser tests.
  - Design: separate `impeccable` pass, stories/VRT as needed.
  - E2E/feature enablement/final checks.
- **Verification**: commands and per-phase minimum checks.
- **Risks / watchouts**.
- **Order and dependencies** if not obvious.

Each phase must have concrete exit criteria.

## 5. Quality checks

Before presenting:

- Every binding requirement is mapped to a phase/task or explicitly out of scope.
- Plan names concrete files/areas to inspect or change.
- No speculative architecture; follow existing repo patterns.
- Covers docs, backend, frontend, and design.
- Includes test strategy and feature-flag/release handling.
- Subagents use the same model as the main chat per repo AGENTS.

## 6. Deliver

- Present the plan in chat and ask for confirmation/corrections.
- If user wants it saved, write to `/home/fixten/.opencode/plan/epic<N>-<slug>.md`.
- Do not start implementation until the user signs off. If in Plan mode, do not modify non-plan files.
