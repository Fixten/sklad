---
name: feature-to-docs
description: Dont load.
---

# Docs-first change

## Purpose

Take a new requirement from the user and carry it through the project's binding docs, UX behavior specs, and an implementation plan — without writing implementation code. Each document is a separate step with its own approval gate. The result is a chain of approved decisions that an implementation agent can follow without guessing.

**Core principle: batch questions per pass, write one doc at a time, nothing written before approval, nothing committed by this skill.**

- Do not touch source code, tests, fixtures, or configuration in this flow.
- Do not commit. The user commits when they choose.
- Show the exact proposed change, get explicit approval, then write.
- Ask questions instead of filling gaps with assumptions.
- Resolve conflicts by quoting the conflicting text and asking the user to rule; never silently work around a conflict.

## Preflight (do this once, before Pass 1)

1. Capture the new requirement in the user's own words. Keep it visible for the whole session.
2. Read `docs/INDEX.md`, especially **Doc authority**. PRD and `tech/` are binding; UX docs are flow guides, not exact UI specs.
3. Read `AGENTS.md` at root and in affected packages. Requirements come from user statements and product docs; code is evidence, never a requirement.
4. Locate the candidate docs: `docs/product/prd/`, `docs/tech/architecture.md`, `docs/tech/data modeling.md`, `docs/product/ux/**/behavior.md`.
5. Validate the scope of every candidate doc before analyzing it: decide whether the requirement changes something that doc owns. If it does not, mark the doc out of scope — no analysis, no question, no write. If scope cannot be decided from the requirement and the doc's own concern, carry it as a question into Pass 1's batched round instead of assuming it is in scope. Record each in-scope/out-of-scope decision in the decision log.
6. Read the in-scope docs and enough code to understand the current state, but do not let current behavior redefine the requirement.
7. Tell the user the shape ahead: **Pass 1** (in-scope binding docs, analyzed together with one batched question round, then written one doc at a time — skipped entirely when none are in scope), **Pass 2** (UX behavior docs), and a final **implementation plan** stage. Each doc is written only after explicit approval.
8. Start a running **decision log** in the conversation: every confirmed choice and its source (user statement or doc line). Reuse it in later stages and in the plan's requirements trace. Append every batched answer, scope decision, and UX decision here as it is confirmed.

## Pass 1 — Binding docs (PRD, architecture, data modeling)

Analyze only the in-scope docs first, then ask every question in one round, then write each in-scope doc only after its own approval. If no binding doc is in scope, skip this pass and go to Pass 2.

1. Read the in-scope docs from `docs/product/prd/INDEX.md` and the relevant PRD file(s), `docs/tech/architecture.md`, and `docs/tech/data modeling.md`. Search all PRD files for the topic and related terms.
2. For each in-scope doc, find the proper place for the requirement: prefer an existing concept section over a new file; add a new file only when no existing concern fits.
3. Check for conflicts with the user's requirement, with existing binding lines, and with the proposed changes to the other in-scope docs (none are written yet). Quote the exact conflicting line, explain the conflict in plain language, and draft the minimal resolution (replace, narrow, or remove) as a question for the user.
4. Keep PRD wording user-facing and implementation-agnostic (no storage formats, endpoints, field names, or UI controls). Keep architecture to components, ownership, communication, infrastructure, and trade-offs — cross-reference data modeling instead of duplicating schema. Keep data modeling to persisted fields and nullability, relations, integrity rules, validation responsibility, and new tables — do not repeat API shapes, component behavior, or deployment details.
5. Accumulate every question from steps 2–4 and every unresolved scope question from Preflight into one list. Merge repeats: one question per distinct decision even if it touches several docs. Do not ask the same decision twice.
6. Ask the batched list once. Record each confirmed answer — including scope rulings — and its source (user statement or doc line) in the decision log.
7. Then, for each in-scope doc in order — PRD, architecture, data modeling — present its exact proposed diff (file, section, text to add/change/remove, reason for placement, conflict resolution from the answers). **Wait for approval** before writing that doc. Write, read back to verify, report, then move to the next doc.

**Scope guard:** the same decision may appear in all three docs, but each doc must describe it from its own perspective. Never copy-paste a paragraph between them.

## Pass 2 — UX behavior docs

Only after Pass 1 is complete (all in-scope docs approved and written, or the pass skipped):

1. Load the `ux-design` skill with the skill tool and follow it. Its staged conversation and approval gates govern this pass.
2. Find all flows touched by the requirement. Read the existing `docs/product/ux/**/behavior.md` files and the approved PRD/tech docs.
   - New flow → create a new `behavior.md` in the appropriate UX folder.
   - Existing flow touched → update that file.
   - Several flows touched → update all of them, one at a time.
3. Follow the skill's discovery loop: present understanding, ask one focused question, update, repeat. Ask only questions that materially change the workflow. Do not invent missing behavior or copy implementation decisions into user-facing behavior.
4. Present the proposed workflow, get approval, then write/update the behavior docs. New conflicts between a behavior doc and a binding PRD/tech decision must be quoted and ruled on by the user.
5. Review the result against the skill's Stage 5 checklist before presenting it.
6. Add every confirmed UX decision to the decision log.

## Stage 3 — Implementation plan

Only after all in-scope docs are approved and written:

1. Base the plan on the approved docs, the decision log, and the repository's actual conventions (`AGENTS.md`, existing feature layouts, test commands). Code is evidence for the plan, not a source of new requirements.
2. Ask the user about plan choices that affect its shape — test layers, filename — if they have not already been stated. Do not ask about things already decided in the docs or conversation.
3. Write the plan to `/home/fixten/.opencode/plan/<feature-slug>.md`. Do not write it into the repository.
4. Use this shape: plain-language design, structure tree (created/rewritten/deleted files and state ownership), itemized additions list with one-sentence justifications, requirements trace with doc citations, execution phases with review checkpoints, tests, and verification commands.
5. Run an adversarial second pass: for every addition, name the cited requirement or library behavior that needs it; remove or merge machinery that no requirement needs.
6. Present the plan path and a short summary. Do not begin implementation.

## Finish

Report:

- files changed in each stage;
- decisions recorded and where they came from;
- open questions left for implementation;
- that nothing was committed and no implementation code was touched.

If the user asks to implement, tell them this skill ends at the plan and a separate implementation step is needed.
