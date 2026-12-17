---
name: plan
description: Do not load.
---

# Implementation planning

Turn any source of requirements — inline user wording, a UX doc, a PRD chapter, a ticket, an epic, or a mix — into an execution-ready plan. Do not implement product code unless the user explicitly asks after planning.

## Input

- Required: at least one requirements source. It may be inline user wording, a path to a doc (UX behavior, PRD, spec, ticket), an epic, or several of these. If the source is missing or ambiguous, ask before reading anything else.
- Optional: constraints, known decisions, scope limits, and overrides (for example a plan title or save path) supplied by a calling skill.

## 1. Gather context

Read in parallel:

- `docs/INDEX.md`; follow doc authority. PRD and tech docs are binding; UX behavior docs guide flow, not exact UI spec.
- Every requirements source supplied by the user (docs, inline text, linked chapters).
- Relevant sections of `docs/tech/data modeling.md` and `docs/tech/architecture.md`.
- Relevant UX behavior docs under `docs/product/ux/`.
- Root and package AGENTS: `AGENTS.md`, `backend/AGENTS.md`, `frontend/AGENTS.md`, `e2e/AGENTS.md` as applicable.
- For UI scope: `frontend/docs/code_style.md`, `frontend/docs/test_style.md`, `frontend/docs/form_conventions.md` (required when working with forms), `frontend/DESIGN.md`.
- Reference plans in `/home/fixten/.opencode/plan/` (closest existing plans).

Inspect the codebase baseline:

- Search backend/frontend/e2e/tests/flags/routes/schema/OpenAPI/generated schema for existing implementation related to the requirements.
- Identify what exists, what conflicts with docs, and what is missing.
- Note migration, spec generation, feature-flag, and test impact.

## 2. Analyze gaps

Build a concrete assessment before drafting:

- **Doc baseline**: binding requirements, invariants, ownership, contracts, cost/money rules, deletion/restore rules.
- **Code baseline**: implemented, partial/stub, mismatched, dead/todo areas.
- **Scope**: in scope now; explicitly out of scope or owned by dependent work.
- **Risks**: contract changes, migrations, defaults, precision/money conversion, flags, VRT/e2e determinism.

## 3. Ask clarifying questions

Ask only questions that materially change the plan. Do not guess when a decision affects contract, data model, or user-visible behavior.

Cover as needed:

- **Baseline posture**: audit/complete existing code vs rebuild; confirm docs/code style override existing code.
- **UX/product behavior**: flow, copy/language, input format, validation, empty/loading/error/success states.
- **Scope boundary**: included now vs deferred; extensibility expectations.
- **Contract/data**: API shape, defaults, naming, migration/backcompat, precision/money conversion.
- **Release**: feature flag enabled now or later.
- **Design**: route the design pass to the `designer` agent with the `design-audit` skill; no separate design spec unless requested.
- **Verification**: unit/browser/VRT/e2e depth and any environment constraints.

## 4. Draft the plan

Use the same process rigor as existing plans. Prefer phase-based structure for cross-stack work; step-based is acceptable for narrow frontend-only work.

Write the plan with these sections:

### Header

- Title: `# Implementation plan — <Feature or change name>` (use the title override supplied by a calling skill, if any).
- Handoff sentence; docs-first ordering.
- `**Status:** DRAFT — awaiting user signoff before Phase 0 starts.`
- Sources table with authority and what each doc provides.

### Resolved decisions

- `D1...Dn` capturing user answers and key plan decisions.

### Standing rules — mandatory preamble for EVERY subagent brief

Include this block, adapted only when necessary:

1. Execute every coding task in a subagent; main session only plans, reviews, and updates the plan file.
2. Read before writing: root `AGENTS.md`, touched package AGENTS; frontend work also reads `frontend/docs/code_style.md` and `frontend/docs/test_style.md`.
3. When working with frontend forms, reading `frontend/docs/form_conventions.md` is required.
4. Implementation follows TDD: write a failing test first, then implement until it passes.
5. Inventory-first: search `src/components/ui/*`, `src/layout/*`, and sibling pages before new components; new components only for genuinely new structures near their consumer. Follow the reuse ladder in `code_style.md`.
6. Pages use `PageLayout`; all text via `Typography`; UI imports only through `@ui/*`, never `@base/*` from feature/page code.
7. Jest strips types without checking them; run `pnpm typecheck` after every backend change.
8. Docs/PRD/data model/code style override existing code. Do not preserve an existing implementation detail merely because it exists.

### Workflow — one phase at a time

Include this flow. The workflow has two main user touchpoints: at the start (the user answers questions and signs off to begin) and at the end (the user reviews the PR). In between, the agent stops and asks the user only for conflicts, questions, or problems that require further approval; otherwise it proceeds to the end of the plan.

1. Main agent describes phase scope/blockers, asks important questions, waits for resolution. If there are conflicts, open questions, or problems that require user approval, stop and ask the user before continuing.
2. At the start of every phase, before any implementation, main agent runs `git rebase master` using the local `master` branch only — no fetch, no `origin/master`. Resolve all conflicts by preserving upstream changes; ask the user when it is unclear how to resolve a conflict.
3. Main agent dispatches one coding subagent with the plan (resolved decisions, phase scope, exit criteria), all applicable docs and AGENTS/frontend guides, and the standing rules.
4. Main agent dispatches a separate review subagent with the plan and exit criteria, all applicable docs and AGENTS/frontend guides, the standing rules, and the changed files.
5. Review checks the plan and exit criteria, and verifies the work against every guide that applies to the phase: root `AGENTS.md`, touched package AGENTS, binding PRD/tech/data-model docs and relevant UX behavior docs, and for frontend work `frontend/docs/code_style.md`, `frontend/docs/test_style.md`, `frontend/DESIGN.md`, plus `frontend/docs/form_conventions.md` when forms are involved. It also checks TDD order (failing test before implementation); design-phase compliance is checked against the `design-audit` skill and its output.
6. Main agent verifies every finding against actual code; all valid findings, however small, are presented/fixed before verification is complete.
7. After exit criteria pass and no must-fix findings remain, main agent commits the phase itself: exactly one commit per phase, with no user signoff required. Record the commit hash in the plan, then proceed to the next phase. Subagents never commit, under any circumstances.
8. After the last phase is committed, main agent pushes the branch and creates a pull request into `master` using the `gh` CLI. The final report states scope delivered, files changed, test counts, review outcome, risks, and includes the PR link.
9. User reviews the PR and notifies the agent when the review is over. Agent checks the PR state with `gh` and determines whether the review is approved or changes are requested.
10. If changes are requested, the agent runs another phase that applies the review fixes, using the same workflow as any other phase (coding subagent, review subagent, verification, one commit). Afterwards it notifies the user, who reviews again. This repeats until the PR is approved.
11. When the PR is approved or merged, the work is done and the plan is marked completed.

### Plan body

- **0. Where the repo stands today**: backend/frontend/docs/config baseline, gaps, mismatches.
- **1. Scope**: in scope / out of scope.
- **2. Constraints / implementation notes**: contracts, data rules, money/precision, flags, conventions (frontend form work requires `frontend/docs/form_conventions.md`), TDD (failing test first, then implement), migration/spec generation.
- **Phases/steps** covering all bases:
  - Docs/UX baseline: behavior doc, user stories, doc alignment.
  - Backend: audit/fix, contract, validation, migrations, tests, OpenAPI/spec/schema generation.
  - Frontend: plumbing, UI/forms/states, browser tests.
  - Design: dispatch a separate `designer` agent subagent and tell it to load the `design-audit` skill. Give it the exact frontend scope (surfaces, files, routes, components), the concrete changes made or proposed, the relevant UX behavior doc, resolved decisions, and exit criteria so it can audit and change the right surface.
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

## 6. Deliver

- Present the plan in chat and ask for confirmation/corrections.
- If user wants it saved, write to `/home/fixten/.opencode/plan/<slug>.md` (use the save-path override supplied by a calling skill, if any).
- Do not start implementation until the user signs off. If in Plan mode, do not modify non-plan files.
