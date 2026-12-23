# Implementation plan — Variant photo from URL

The docs-first chain is complete: PRD and UX behavior doc are written and approved. This plan
covers the remaining implementation, which is **frontend-only** — the browser downloads the
linked image and uploads it through the existing photo endpoint. No backend, contract,
migration, spec, or feature-flag changes.

**Status:** IMPLEMENTED — Phases 1–2 committed; PR open for user review.

| Source                                                                  | Authority     | Provides                                                                               |
| ----------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------- |
| `docs/product/prd/materials.md`                                         | Binding       | Photo can be provided as a file or from a link to an image                             |
| `docs/product/ux/material-catalog/behavior.md`                          | UX flow guide | Link input in create/edit, same type/size rules, failure reporting, retry, no preview  |
| `docs/tech/architecture/api.md`, `docs/tech/architecture/principles.md` | Binding       | Raw-bytes photo API, upload after creation, `materialVariant` flag gates photos        |
| `docs/tech/data modeling.md` §2.3, §34                                  | Binding       | Stored photo = file + content type; transport rules: `image/jpeg`/`png`/`webp`, ≤ 5 MB |
| `docs/todos.md`                                                         | Task record   | `- add url upload for variant image`                                                   |

## Resolved decisions

- **D1** — The link is an input method: the browser downloads the image and uploads bytes via
  the existing `PUT /api/material-variant/photo/{id}`. Links the browser cannot download (CORS,
  unreachable) fail with a clear message; file upload stays the fallback. _(user ruling)_
- **D2** — Zero backend changes; architecture and data modeling docs stay untouched.
  _(previous session ruling)_
- **D3** — The link is resolved (downloaded + checked) at submit, **before** any mutation. A bad
  link is an invalid value: error on the form, nothing saved, entered values preserved.
  _(user-approved recommendation)_
- **D4** — Client transport guard after download: response `Content-Type` must be one of the
  three supported types and the body ≤ 5 MB — the same limits the backend enforces
  (`PHOTO_MEDIA_TYPES`, `PHOTO_MAX_BYTES`); the backend remains authoritative. Failures reuse
  the existing copy; a failed download gets new copy `«Не удалось загрузить изображение по
ссылке.»`. _(user-approved recommendation)_
- **D5** — One photo; the last provided source wins; removing clears both inputs.
- **D6** — The create-flow retry-from-page state carries the **resolved bytes**
  (`VariantPhotoRetry.file` widens `File` → `Blob`), not the URL — no re-download, retry flow
  unchanged.
- **D7** — No photo preview (separate open todo); no new feature flag (`materialVariant` already
  enabled).

## Standing rules — mandatory preamble for every subagent brief

1. Execute every coding task in a subagent; the main session only plans, reviews, and updates
   the plan file.
2. Read before writing: root `AGENTS.md`, `frontend/AGENTS.md`; also
   `frontend/docs/code_style.md` and `frontend/docs/test_style.md`.
3. This is form work: reading `frontend/docs/form_conventions.md` is required.
4. Implementation follows TDD: write a failing test first, then implement until it passes.
5. Inventory-first: search `src/components/ui/*` and sibling pages before new components;
   extend `PhotoField` (single consumer: Variant edit form) rather than adding a new component.
6. Pages use `PageLayout`; all text via `Typography`; UI imports only through `@ui/*`, never
   `@base/*` from feature/page code.
7. Run `pnpm --filter frontend typecheck` after changes.
8. Docs/PRD/data model/code style override existing code. Do not preserve an implementation
   detail merely because it exists.

## Workflow — one phase at a time

### Phase record

- Phase 1: commit `79c3798` — link input, resolver + guard, schema, submit integration,
  `VariantPhotoRetry` Blob widening, apiStub URL seam, 16 unit + 10 browser tests, VRT
  baselines updated. Review: APPROVE, 2 MINORs fixed (prettier, fetch timeout), 2 NITs fixed.
  Surfaced to Phase 2 audit: clearing the link input after picking a file silently drops the
  picked file (consistent with D5, worth a design look).
- Phase 2 (commit `d75a809`): design audit — APPROVE with 2 fixes applied (compact remove button outside `Field`,
  hint trades for error per `InputField` convention); native file-input chrome logged as a new
  todo. E2E «applies a variant photo from a link» added (full e2e suite 33 green). Fullcheck
  green. Review: APPROVE, 3 NITs fixed (asInput guard, pngBytes hoisted).
- Phase 3 (commit `6c36f7f`): user PR review comments addressed — resolver moved to `@ui/PhotoField` with a
  `resolvePhotoValue` seam; `onSubmit` split (`submitEdit`/`submitCreate` + pure
  `variantPatchDto`/`variantPhotoRetry` in `EditForm/submit.ts`); 12 photo browser tests moved
  to `EditForm/photo.browser.test.tsx`. Review: APPROVE, 2 NITs fixed. Tests: unit 268,
  browser 308, fullcheck green.

1. Main agent describes phase scope/blockers, asks important questions, waits for resolution.
   Stop and ask the user whenever a conflict, open question, or problem requires approval.
2. At the start of every phase, before any implementation, main agent runs `git rebase master`
   using the local `master` branch only — no fetch, no `origin/master`. Resolve all conflicts by
   preserving upstream changes; ask the user when unclear.
3. Main agent dispatches one coding subagent with the plan (resolved decisions, phase scope,
   exit criteria), all applicable docs and guides, and the standing rules.
4. Main agent dispatches a separate review subagent with the plan and exit criteria, the
   docs/guides, the standing rules, and the changed files.
5. Review checks plan and exit criteria, verifies against root `AGENTS.md`,
   `frontend/AGENTS.md`, the binding PRD/tech docs, `material-catalog/behavior.md`,
   `frontend/docs/code_style.md`, `test_style.md`, `DESIGN.md`, and `form_conventions.md`;
   checks TDD order.
6. Main agent verifies every finding against actual code; all valid findings, however small,
   are fixed before verification is complete.
7. After exit criteria pass, main agent commits the phase itself: exactly one commit per phase,
   no user signoff required. Record the commit hash in the plan, then proceed.
8. After the last phase, main agent pushes the branch and creates a PR into `master` with the
   `gh` CLI; final report states scope, files changed, test counts, review outcome, risks, PR
   link.
9. User reviews the PR and notifies the agent; agent checks PR state with `gh`.
10. If changes are requested, a new phase applies them with the same workflow; repeat until
    approved.
11. When approved or merged, the plan is marked completed.

## 0. Where the repo stands today

- **Docs (written in this flow):** PRD `materials.md` line 27;
  `material-catalog/behavior.md` user flow, Creating, Editing, Important cases, Out of scope.
- **Frontend:** `PhotoField` (`src/components/ui/PhotoField/index.tsx`) takes a `File`, one
  consumer (`VariantPage/EditForm/index.tsx`). `variantEditSchema`:
  `photo: zod.instanceof(File).nullable().optional()`. Submit: create/update mutation →
  `setPhoto`/`removePhoto`; create-time photo failure navigates to the variant page with
  `photoRetry` state (`VariantPhotoRetry { file: File; message }`, compared by reference in
  `VariantPage`). 413/415 map to user copy in `api-error-message.ts`.
- **Backend (untouched):** raw-bytes `PUT /api/material-variant/photo/{id}` validates content
  type and 5 MB at the boundary (`materialVariant.zod.ts`: `PHOTO_MEDIA_TYPES`,
  `PHOTO_MAX_BYTES`).
- **Test infra gap:** `createApiStub`/`stubRoutes` is typed to OpenAPI `paths` keys only —
  cannot stub an external image URL; needs a small typed extension. E2E can use Playwright
  `page.route`.
- **Flags:** `materialVariant: true` in `features.config.json`.

## 1. Scope

**In:** link input in `PhotoField`; URL acceptance in the edit schema; link→bytes resolver with
transport guard; submit integration (create, edit, hidden variant); `VariantPhotoRetry` Blob
widening; error copy; unit + browser + VRT + one e2e test; design audit; todo checkbox.

**Out:** any backend change; contract/spec/`schema.d.ts` changes; migrations; hotlinking (the
URL is never stored); photo preview; supply-creation and photo-display changes.

## 2. Constraints / implementation notes

- Form conventions: RHF owns values/errors; preserve entered values after failures; field
  errors stay in RHF (`setError` on the photo field); one submission path; `Button pending`,
  never disabled.
- The client guard (D4) is a fail-fast short-circuit, not a second rule source — same
  constants, same copy; backend stays authoritative.
- Code style: prefer `undefined` over `null` — the photo field's existing `null` = explicit
  removal is kept; an empty link field is `undefined` (no change).
- Zod v4 syntax for the union (`File | URL string | null | undefined`); check the exact v4 API
  when writing the schema.
- Heavy suites (browser, VRT, e2e) run standalone, one at a time; no orphan servers after
  testing.

## Phase 1 — Link input, resolution, form integration

1. **Test stub extension** (TDD): allow exact non-API URL routes in `src/test/apiStub.ts`
   (`stubRoutes` gains a typed seam for external URLs, `Response` replies already supported);
   no loosening of API key safety.
2. **Resolver** `src/features/Variant/photoSource.ts`:
   `resolvePhotoSource(source: File | string): Promise<Blob>` — `File` passes through; URL →
   `fetch` → guard type/size → `Blob`; typed failures carrying user copy (D4). Unit tests:
   passthrough, happy path, unsupported type, too large, network/CORS failure, non-image
   content type.
3. **Schema** `VariantPage/EditForm/schema.ts`: photo accepts a `File`, an http(s) URL string,
   or `null`; trims; empty string → `undefined`; malformed URL → field error (copy confirmed by
   design audit).
4. **`PhotoField`**: link text input beside the file input; last source wins (D5);
   «Удалить фото» clears both; hint updated; field-wrapper error wiring (`data-invalid`,
   `aria-describedby`).
5. **`EditForm`**: resolve at submit before any mutation (D3); failure → field error, nothing
   saved; save button pending covers resolution; retry state carries resolved bytes;
   `VariantPhotoRetry.file: File → Blob` in `Variant.model.ts`; `VariantPage` retry unchanged
   (reference comparison still valid).
6. **Browser tests** (api-stub + extended URL stub): create with link → POST then PUT with
   fetched bytes and content type; create bad link → no POST, field error, values preserved;
   create unsupported/too-large link → no POST, existing copy; edit replace via link → PATCH
   then PUT; edit bad link → no PATCH, no PUT, existing photo untouched; last-source-wins both
   directions; hidden variant link flow.
7. **VRT**: update `VariantPhoto.vrt.test.tsx` screenshots/aria snapshots via
   `pnpm --filter frontend vrt:update` (chromium-linux).

**Exit criteria:** `pnpm --filter frontend test`, `test:browser`, `vrt` green (heavy ones
standalone); `typecheck` + `lint` green; zero backend files touched; every photo line in
`behavior.md` traces to a passing test.

## Phase 2 — Design audit, e2e, verification sweep

1. **Design audit**: dispatch a `designer` subagent with the `design-audit` skill; scope =
   `PhotoField` + Variant edit form surface (labels, hint, error copy, focus order); apply or
   explicitly waive findings.
2. **E2E**: one focused test in `e2e/tests/material-catalog.spec.ts` — «applies a variant
   photo from a link»: `page.route` fulfills a fixed image URL with PNG bytes, create the
   variant via UI with the link, expect the photo on its page. Run per `e2e/AGENTS.md` (serial,
   ports 1200/5273, `127.0.0.1`, standalone, no orphan servers).
3. **Verification**: `pnpm --filter frontend fullcheck`; then `pnpm e2e` standalone.
4. **Close-out**: mark `docs/todos.md` `- [x] add url upload for variant image`.

**Exit criteria:** design findings resolved; e2e green; fullcheck green; todo updated.

## Verification

- Phase 1: `pnpm --filter frontend test` · `pnpm --filter frontend typecheck` ·
  `pnpm --filter frontend lint` · `pnpm --filter frontend test:browser` (standalone) ·
  `pnpm --filter frontend vrt` (standalone, `vrt:update` first).
- Phase 2: `pnpm --filter frontend fullcheck` · `pnpm e2e` (standalone).

## Risks / watchouts

- **CORS/mixed content is the designed failure mode** (D1): some links won't download
  in-browser; the error copy must make the file fallback obvious. E2e must use `page.route`,
  not a real external URL.
- The server-declared `Content-Type` is trusted (no byte sniffing) — an image served as
  `application/octet-stream` is rejected as unsupported, exactly as the backend would reject
  it.
- VRT baselines are environment-sensitive (`-chromium-linux`).
- The `apiStub` typing extension must not loosen existing API-route key safety.
- React Compiler is on — no manual `useMemo`/`useCallback` in `PhotoField` changes.
