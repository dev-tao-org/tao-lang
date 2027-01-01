# Pre-MVP design and implementation

[Decisions](Decisions.md) is the sole authority for settled behavior. [Photos](Photos/Photos.tao) contains the approved source and all additional nonexecuting Tao examples; its [compiled counterpart](Photos/Photos.compiled.ts) preserves source lines. This is the single open-work checklist. As work is approved, update both source and output, record the decision once, and remove the completed task. Do not treat the examples marked nonexecuting as accepted syntax.

The numbered review snippets in Photos.tao follow this dependency order; the checklist tracks work rather than repeating their code.

## 1. Small language and compilation questions

- [ ] Demonstrate optimistic create/update/delete and client-computed arithmetic replacements, server confirmation, rejection and unknown commit outcome; reconcile without refetch on success. Test that a later failed step does not roll back an earlier committed standalone mutation or a draft write.
- [ ] Implement and test version-based conditional clearing in PictureEditor, including a delayed argument read (send A, edit to B before the callee reads, save A and leave B), A→B→A, rejection/revocation/deletion while editing. Entity-draft updates separately target the original or fail, never silently create a replacement.
- [ ] Confirm direct read-only access on an opaque version, live reads, and local state initialization versus ordinary input capture at calls/writes. Reject monitoring captured versions and mixed version/value comparison. Verify checked responses, effectful set versus lazy evaluation and render body alias scope.
- [ ] Decide compiler projection/inference flag and preset names, defaults, configuration scope, precedence, explicit author-facing projection contracts and public/bodyless contract requirements (response/result/failure inference, recursion, partial completion, report and phase payload inference).
- [ ] Revisit nested conditional drafts (stable React hook order, keyed identity, lifetime across unmount/remount); for MVP require top-level drafts. Prove stable hook boundaries, keyed row/editor identity, reactive subscriptions and branch-local collectors.

## 2. Action execution and ownership

- [ ] Implement the settled single hash naming model (singular-only latest accepted; plural owner-wide with creating-scope exact singular), optional per-entry multi-wait result bindings and formatting. Verify declaration punctuation with phases, nested qualification, retained-run lifetime, absence/eviction, handoff visibility, and multi-wait result initialization/failure behavior. Reject joining before launch or persisting a live run.
- [ ] Implement named typed failure contracts and `when` invocation recovery (#10); settle failure construction/emission, names of propagated failures and common generic payload shape. Prove remote success, matched fallback success, fallback failure, unmatched failure, cancellation and incompatible/missing recovery result without inventing a separate recover keyword.
- [ ] Review the remaining action-level/session handoff, phase references, targeted failure, acknowledgment, explicit retry and same-scope launch/wait policies; preserve separate semantics of join, background and success-only handoff.
- [ ] Prove cancellation, shared waiters versus owners, batch failure/unwinding, cleanup ordering/reentrancy, cleanup errors, initiating outcome preservation, late completion and canceled prompt responses. Specify the core action's intrinsic cleanup lifecycle event and its `on cleanup ->` handler lowering (ordinary reports are nonblocking; cleanup handlers must be awaited). Specifically test cancellation at successful resource binding before the immediately following cleanup registration; registration must win, and the acquired resource must not leak. Test failed acquisition and undelivered resource ownership as separate cases.
- [ ] Decide delivery under report load, singular tracking's second-start policy and whether repeated handlers may launch independently while one awaits. Review retained progress, phase pairing, multiple child progress aggregation and explicit expected counts if needed.
- [ ] Implement bare activity and guard default feedback, optional failed/completed payload bindings; decide whether partial matcher blocks use defaults for omitted states and a shared per-action/global configurable default renderer. Settle overlapping activity behavior, acknowledgment and diagnostics beyond the warning; concurrent asks, independent responses, modal/nonmodal presentation, back/dismiss, queue/replacement and navigator ownership.

## 3. Provider and workspace contracts

- [ ] Define multi-file Tao workspaces, import/visibility rules across source files, apps and packages. Extend Photos with a minimal real multi-file example.
- [ ] Define app variants for production, staging and tests, shared app definition, variant configuration and selection of data/storage/auth providers; validate every selected alternative.
- [ ] Define provider capability declarations, generated sidecar interfaces and registration; demonstrate a supported operation and a compile error for a missing capability, including ordered per-parent pagination and conditional writes and provider conflict reporting.
- [ ] Investigate typed feed declarations, computed/live data, subscriptions and spatial demand before MVP. Keep ordinary entity queries separate from fixed lists; capability guarantees are provider-specific.
- [ ] Test provider-demand lifecycle: paging replacement, window extension, retrying the same cursor, exhaustion, responsive resizing and stable anchors. Switch from Album A to B while A's next-page request is pending; late A results/errors must never affect B, and returning to A may reuse only valid A cache. Verify the generated typed Picture item slot in a real emitted TS consumer, rejecting an Album-only callback.
- [ ] Specify query refresh, cache bounds, default retry policy, provider cursor/session guarantees; evaluate whether explicit Tao cursor extension is useful beside consumer-driven demand.

## 4. Native data and storage

- [ ] Complete native photo library, quiet read/permissions, picker and sharing flows. Decide File/Image/ByteSource, thumbnail variants; settle naming of native/device/platform/system APIs.
- [ ] Specify data/storage upload-before-commit handoff and required capability/interface, built-in upload phase/progress, retry identity, uncertainty reconciliation, orphan expiry/cleanup, reused storage, cancellation before versus after commit.
- [ ] Preserve stepped sidecar actions, per-file and batch progress, cancellation, retained terminal outcomes, and both explicit upload-then-create and managed-create flows. Decide retry UI and observable upload versus save status; optimistic visibility is not confirmation.

## 5. Synchronization and conflict resolution

- [ ] Implement provider conflict interfaces, default runtime resolution overlay and optional custom handling, exact mutation acknowledgments, server-resolution notices versus pending conflicts versus unknown/rejected outcomes. Preserve optional version history, metadata, timestamps and opaque tokens without using device clock order. Prove core input indication, tap and Save-time fallback even for custom inputs, and reopening on delayed offline rejection. No mandatory app-authored handler.
- [ ] Implement and test the approved #28 draft conflict set and local field/whole-draft `resolve`: a source update to an unedited field remains live; a source change overlapping an edited field marks a conflict; resolve retains edits and clears only acknowledged markers; resetting drops just the selected edit and marker; later overlapping changes conflict again. Verify convergence with a reported conflict: retain the marker until acknowledgment/reset or authoritative resolution; distinguish net edit equality from unresolved intent. Delete the old conflict-owned proposal and version-side selection machinery from implementation plans.
- [ ] Specify and test the minimal provider conditional-write interface, opaque precondition capture and ordering, including a source update between display, resolve and save. Verify server-reported conflicts, stale or unseen authoritative changes, independent draft editors, offline rejection after closure, exact operation acknowledgment and later typing. Choose provider-specific revision granularity and conservative fallback for unknown conflicting fields; no separate version object or `against` clause in the Tao draft API. Consider explicit snapshot spelling independently of conflict handling. Cooperative editing is separate.
- [ ] Test same/different fields, equal value, clearing optional fields, merge/custom/defer, unique collisions and duplicate creates, lost-response retries, update/delete and delete/delete, explicit recreation, related deletion, relationship and collection edits, additive operations, atomic multi-entity changes and dependent queued mutations. Distinguish actual conflicts from validation, permission, missing data and network failures. Exercise offline album rename, restart/reopen, newer server revision and later unsaved typing.

## 6. Acceptance and implementation

- [ ] Reconcile nonexecuting examples with current Tao syntax (especially prompts, parameter-before-arrow, view render roots, type matching, entity identity, sidecar helpers and query/consumer separation); promote unique approved cases into Photos' executable source, remove the superseded snapshots.
- [ ] Add previews and interaction tests; deterministic clocks/faults, property generation/shrinking, finite-state models and incremental preview/test invalidation are candidate techniques ([Testing](Proposals/Testing.md)).
- [ ] Establish executable source-to-output acceptance tests, source maps, strict generated interface checks, actual runtime sidecar binding, provider conformance and React Native device tests. Preserve line mapping and compile all prose/examples.
- [ ] Build the minimum runnable vertical slice with actual providers; verify pick/upload/save/display, cancellation, partial success, retry and paginated groups. Implement compiler/runtime contracts rather than mistaking checked sketches for working runtime.
- [ ] Implement explicit scope-owned monitors of entities, collections, locals and drafts (Photos #06/#34). Define start time, source identity, lifecycle on replacement, revision/event semantics, version-list history and projection; retain every observed change initially. Version comparisons need no monitor; history is not permanent entity history. Draft overlays and provider submission confirmation remain separate; correlate submitted edit generations with provider updates.

## Before MBP / after MVP

- [ ] Post-MVP: consider restoring the contents of an entire historical version into an existing draft in one operation (revert to a revision, then edit before submission). Do not update the server implicitly; MVP can edit fields individually. No retrospective monitor history before observation begins.

- [ ] Post-MVP: consider `edits Draft` returning the net outstanding field differences from its source, not a chronological history. MVP exposes only `Draft has edits`; `versions Monitor` remains the ordered observed history.

- [ ] Post-MVP: evaluate min, max and clamp statement/update shorthands. MVP expresses bounds with ordinary when comparisons.
- [ ] Post-MVP: explore a general server execution modifier for typed authoritative transformations, server functions/actions, transactions, scheduled work and event triggers. See [Stockroom](Stockroom/Stockroom.server.tao). Do not introduce server deltas into the MVP update contract.

- [ ] Persist domain drafts and receipts without restoring session work; define recovery semantics before MBP.
- [ ] Evaluate provider-owned replayable transactions/server execution after MVP and before MBP where needed; do not prompt within a transaction.
- [ ] Before MBP, decide whether public result and failure annotations should be mandatory; check partial success results, recursion, ambiguity, escaping typed failures, response inference, explicit reports and phase boundaries.
- [ ] Post-MVP: consider best-effort suspend/resume of in-flight work, defining observable pause state, completion races and provider-specific support.
