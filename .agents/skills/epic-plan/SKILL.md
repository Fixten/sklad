---
name: epic-plan
description: Do not load.
---

# Epic Plan

Create an execution-ready plan for a Sklad product epic. Do not implement product code unless the user explicitly asks after planning.

## Input

- Required: epic number or epic file (for example `4` or `docs/product/epics/4-configure-labor-cost.md`).
- Optional: constraints, known decisions, or scope limits.

## 1. Gather epic-specific context

Read the following epic-specific sources:

- Target epic: `docs/product/epics/<n>-*.md` and `docs/product/epics/INDEX.md`.
- Linked PRD chapters from the epic.
- Reference plans: `/home/fixten/.opencode/plan/epic2-supplies-frontend.md` and `/home/fixten/.opencode/plan/epic3-product-templates.md` (or closest existing epic plans).

Inspect the codebase baseline for existing epic-related implementation:

- Search backend/frontend/e2e/tests/flags/routes/schema/OpenAPI/generated schema for existing epic-related implementation.
- Identify what exists, what conflicts with docs, and what is missing.
- Note migration, spec generation, feature-flag, and test impact.

## 2. Epic-specific analysis and questions

When analyzing gaps and asking questions, cover in addition to the general checks:

- Epic user stories; epic invariants, ownership, cost/money rules, deletion/restore rules.
- Scope: in scope for this epic; explicitly out of scope or owned by dependent epics.
- Release: feature flag enabled in this epic or later.

## 3. Hand off to the planning skill

Load and follow the `plan` skill to finish the plan. Feed it:

- the epic-specific context and analysis above,
- the user's optional constraints, known decisions, and scope limits,
- these overrides:
  - plan title: `# Implementation plan — Epic <N>: <Name>`
  - save path: `/home/fixten/.opencode/plan/epic<N>-<slug>.md`
  - Docs/UX phase: include epic user stories and doc alignment

The `plan` skill owns gap analysis, clarifying questions, draft structure, standing rules, subagent workflow, verification, quality checks, and delivery. Do not duplicate those steps here — follow them from `plan`.
