---
name: feature-to-docs
description: Dont load.
---

# Docs-first change

## Purpose

Take a new requirement from the user and carry it through the project's binding docs, UX behavior specs, and an implementation plan — without writing implementation code. Each document is a separate step with its own approval gate. The result is a chain of approved decisions that an implementation agent can follow without guessing.

**Core principle: one step at a time, nothing written before approval, nothing committed by this skill.**

- Do not touch source code, tests, fixtures, or configuration in this flow.
- Do not commit. The user commits when they choose.
- Show the exact proposed change, get explicit approval, then write.
- Ask questions instead of filling gaps with assumptions.
- Resolve conflicts by quoting the conflicting text and asking the user to rule; never silently work around a conflict.

## Preflight (do this once, before Stage 1)

1. Capture the new requirement in the user's own words. Keep it visible for the whole session.
2. Read `docs/INDEX.md`, especially **Doc authority**. PRD and `tech/` are binding; UX docs are flow guides, not exact UI specs.
3. Read `AGENTS.md` at root and in affected packages. Requirements come from user statements and product docs; code is evidence, never a requirement.
4. Locate the candidate docs: `docs/product/prd/`, `docs/tech/architecture.md`, `docs/tech/data modeling.md`, `docs/product/ux/**/behavior.md`.
5. Read the relevant docs and enough code to understand the current state, but do not let current behavior redefine the requirement.
6. Tell the user the stages ahead (PRD → architecture → data modeling → UX → implementation plan) and that each will be approved before it is written.
7. Start a running **decision log** in the conversation: every confirmed choice and its source (user statement or doc line). Reuse it in later stages and in the plan's requirements trace.

## Stage 1 — PRD

1. Read `docs/product/prd/INDEX.md`, then the relevant PRD file(s). Search all PRD files for the topic and related terms.
2. Find the proper place for the requirement. Prefer an existing concept section over a new file; add a new file only when no existing concern fits.
3. Check for conflicts with existing requirements. If the new requirement contradicts a binding line:
   - quote the exact line;
   - explain the conflict in plain language;
   - propose the minimal resolution (replace, narrow, or remove the old line);
   - ask the user to choose. Do not edit until they rule.
4. Keep the wording user-facing and implementation-agnostic: no storage formats, endpoints, field names, or UI controls.
5. Present the change back to the user: file, section, exact text to add/change/remove, and the reason for the placement. Include conflict resolution if any.
6. **Wait for approval.** Write the file only after approval. Read it back to verify, then report and move on.

## Stage 2 — Architecture

Same process as Stage 1, applied to `docs/tech/architecture.md`:

1. Find the existing sections that own the concern (components, module boundaries, API, configuration, deployment, data safety, principles, decisions table).
2. Check for conflicts with the architecture's recorded decisions and with the approved PRD update. Quote and ask if anything contradicts.
3. Write only architecture-scope content: system components, ownership, communication, infrastructure, and trade-offs. Do not duplicate field-level schema details — cross-reference data modeling instead.
4. Present the exact diff (location + wording + conflict handling). Wait for approval, then write and verify.

## Stage 3 — Data modeling

Same process, applied to `docs/tech/data modeling.md`:

1. Find the relevant sections (entity fields, relations, derived data, deletion, transactions, validation responsibility, table set, ownership, ID/timestamp rules).
2. Check for conflicts with the approved PRD and architecture updates, and with the existing model (deletion strategy, uniqueness, historical records). Quote and ask before changing any binding rule.
3. Write only data-model scope: persisted fields and their nullability, relations, integrity rules, validation responsibility, and whether new tables are needed. Do not repeat API shapes, component behavior, or deployment details.
4. Present the exact diff. Wait for approval, then write and verify.

**Scope guard:** the same decision may appear in all three docs, but each doc must describe it from its own perspective. Never copy-paste a paragraph between them.

## Stage 4 — UX behavior docs

Only after Stages 1–3 are approved and written:

1. Load the `ux-design` skill with the skill tool and follow it. Its staged conversation and approval gates govern this stage.
2. Find all flows touched by the requirement. Read the existing `docs/product/ux/**/behavior.md` files and the latest PRD/tech docs.
   - New flow → create a new `behavior.md` in the appropriate UX folder.
   - Existing flow touched → update that file.
   - Several flows touched → update all of them, one at a time.
3. Follow the skill's discovery loop: present understanding, ask one focused question, update, repeat. Ask only questions that materially change the workflow. Do not invent missing behavior or copy implementation decisions into user-facing behavior.
4. Present the proposed workflow, get approval, then write/update the behavior docs. New conflicts between a behavior doc and a binding PRD/tech decision must be quoted and ruled on by the user.
5. Review the result against the skill's Stage 5 checklist before presenting it.
6. After the behavior specs are approved, ask the user whether to create a disposable prototype. Follow their answer; do not assume it.
7. Add every confirmed UX decision to the decision log.

## Stage 5 — Implementation plan

Only after all docs are approved and written:

1. Base the plan on the approved docs, the decision log, and the repository's actual conventions (`AGENTS.md`, existing feature layouts, test commands). Code is evidence for the plan, not a source of new requirements.
2. Ask the user about plan choices that affect its shape — budgets, test layers, filename — if they have not already been stated. Do not ask about things already decided in the docs or conversation.
3. Write the plan to `/home/fixten/.opencode/plan/<feature-slug>.md`. Do not write it into the repository.
4. Use the shape from root `AGENT-GUIDE.md`: plain-language design, structure tree (created/rewritten/deleted files and state ownership), itemized additions list with one-sentence justifications, requirements trace with doc citations, execution phases with review checkpoints, tests, and verification commands. Honor any budgets the user sets.
5. Run the adversarial second pass from `AGENT-GUIDE.md`: for every addition, name the cited requirement or library behavior that needs it; remove or merge machinery that no requirement needs.
6. Present the plan path and a short summary. Do not begin implementation.

## Finish

Report:

- files changed in each stage;
- decisions recorded and where they came from;
- open questions left for implementation;
- that nothing was committed and no implementation code was touched.

If the user asks to implement, tell them this skill ends at the plan and a separate implementation step is needed.
