---
name: design-audit
description: Do not load.
---

# Design audit

Audit and improve UI with the `impeccable` `critique` command against the scope and criteria supplied by the caller. Accept that input from anywhere — a user request, a plan, or an agent brief — and do not assume a particular workflow or document type.

## Input

Use the supplied scope (surfaces, files, routes, or components) and criteria. Ask only when the scope or criteria are missing.

## Work

Run `impeccable` `critique` against the supplied scope and criteria, then make the changes it calls for inside that scope. The critique playbook owns how the work is done.

## Applicable guidance

Follow the docs that govern the scope: `docs/INDEX.md` (doc authority), any relevant UX behavior doc, `frontend/DESIGN.md`, `frontend/docs/code_style.md`, `frontend/docs/test_style.md`, and `frontend/docs/form_conventions.md` when forms are involved. PRD and tech docs bind; UX behavior docs guide flow, not exact UI.

## Exit criteria

- `impeccable` `critique` ran against the supplied scope and criteria.
- Resulting changes stay inside that scope and follow the applicable guidance above.
- Findings and any unresolved questions are reported.
