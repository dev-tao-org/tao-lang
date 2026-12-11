# Local State and Data Drafts WIP

Use local state to retain a text or numeric value for the life of a view instance.

```tao
use tao@ui Button

view SaveButton {
  state Caption = "Save"
  render Button(Caption) {
    on press -> set Caption = "Saved"
  }
}
```

#### `state Caption = "Save"`

Declare state inside a view before `render`. Tao infers `text` from `"Save"`. Each instance initializes its own state when mounted and retains it across renders, even when an input used to initialize it later changes.

Use `state Name = Value as Type` to widen an initializer. `state Type Name = Value` is shorthand for the same conversion. Its result type sets the state type for later writes. See [Type Conversions](Type%20Conversions.md).

#### `set Caption = "Saved"`

Use `set` inside an [action](Actions%20and%20Results.md) to replace the nearest visible state binding. Its value must fit the type inferred from the initializer. An equal replacement leaves dependent views unchanged. Unmounting a view discards its local state.

#### Planned detached drafts

The agreed future design uses detached drafts to edit datasource values before explicitly saving them.

```tao
state Draft = draft Item
```

#### Detached edits

Within a user’s session, each existing item has one default draft and can have separate named drafts. Two references to the same item’s default draft, or to the same named draft, share edits immediately across views. File paths, view names and local binding names do not identify the draft.

Saving captures all outstanding field changes in that draft, including edits made through another reference. If two forms use different draft names, saving one submits only its changes. Untouched fields in the other draft follow updates to the underlying item. For a value that should stay fixed until explicitly changed, initialize ordinary local state from the field instead.

Tao automatically persists unsent edits to local disk under the draft’s default or explicit name, scoped to its user and original item. Reopening the editor or relaunching the same app version restores those edits for the same user and item. Explicit discard or sign-out clears the stored draft. Only explicit submission queues a datasource write. Ordinary state persistence and provider durability for an already submitted write have separate lifetimes.

A direct authorized read can establish readability, establish unreadability or leave access temporarily unverified. Authoritative unreadability hides the retained draft and blocks save. A fresh authorized read of the same item in the same session can reveal the edits again. List omission, stale cache, token refresh and transient errors do not establish revocation. Write denial alone can leave read access intact. Retention does not allocate a subscription per draft.

Save targets the original item and captures the values at the click. Its outcome preserves edits made since submission. The provider owns sync, conflict and rejection outcomes; Tao owns draft lifetime and presentation routing.

`state Draft = draft Item` binds the view to the item’s default draft. Remounting the view reconnects the binding to the retained draft in the same session. Writable fields within that state can be supplied to sidecar parameters declared with `state`.

Ordinary re-renders and datasource query updates do not reinitialize retained draft state or overwrite its unsaved edits. Use `set` to replace a draft explicitly.

#### Live fields and conflicts

Persist the draft with the schema used to encode it. For each edited field, retain its value immediately before the first outstanding edit and its current draft value. During development, restore edits and their baselines for fields that still exist with compatible types. Untouched fields continue to follow the readable source. When the source becomes readable after reopening, compare it with the restored edits just as for a live update. Release upgrade handling remains a separate pre-MVP review.

A draft tracks an existing or not-yet-created entity and a baseline for each field. Untouched fields follow live source changes immediately and advance their baselines. Locally edited fields retain their edits. A field conflicts when the local and source values both differ from its baseline and from each other. Equal local and source values do not conflict.

Choosing the source version adopts only conflicted fields, preserving unrelated local edits. Choosing the local version submits the local patch. The conflict branch receives the live entity; the exact inspection and selection syntax, related-entity behavior, and protection against a source change during selection remain open.

The agreed conflict choices use ordinary updates: `update Draft with Item` adopts the source's conflicted fields locally; `update Item with Draft` submits the draft's changed fields to the datasource. No separate `resolve` or `force` operation is required. This conflict-resolution behavior does not establish general draft-update semantics outside that context.

Choosing the source version reads its latest values at button activation, rather than retaining the version previously displayed. Only fields currently conflicted are adopted; unrelated local edits remain.

#### Submission and confirmation

`create DATA with DRAFT` and `update DATA with DRAFT` explicitly submit to the selected provider. Updates capture only locally changed fields at submission. Later edits remain in the draft while the submission proceeds.

After authoritative creation confirmation, the draft binds to the created entity and preserves newer edits. Local acceptance, an optimistic query value, or a lost acknowledgement is not authoritative confirmation. Providers own queueing, overlapping-write handling and acknowledgement recovery. The public API for distinguishing local and remote acceptance remains open; it does not require general individual-action inspection.

An optimistic echo does not discard submitted edits or their recovery baseline. Matching draft and source values can remove a visible conflict while recovery information remains until authoritative confirmation. If the provider rolls back a rejected write, the draft retains the user's edits. An older confirmation must not erase newer edits.

If a provider cannot confirm the remote outcome, retain the recovery information until confirmation arrives or the draft is explicitly discarded. Lack of confirmation capability does not prevent using editable drafts.

If the source entity is deleted while editing, retain the draft. Saving must not silently recreate the entity. The app may offer explicit creation from the retained draft, with a new provider-assigned identity.

#### Persistence

State is in memory by default. Persist an ordinary state value with an explicit stable key:

```tao
state SidebarWidth = 280 (persist "sidebar-width")
```

Automatic-key shorthand is deferred to a follow-up.

The agreed future storage schema comes from the initializer's type, including when Tao infers it. For example, `state SidebarWidth = 280 (persist "sidebar-width")` has a `number` schema. Use `as` when the intended schema is wider than the initial value's type.

#### Sign-out

Signing out clears all local app state, including persisted state and drafts. Unsaved edits are discarded and are not restored on a later sign-in. This lifecycle boundary also ends the retention of draft recovery information described above.

App sign-out also signs out of the connected provider. The provider handles clearing its own local state through its logout lifecycle; Tao clears the app state and drafts it owns. Tao does not introduce a separate provider queue-cleanup policy.

#### Draft submission inputs

To submit a change, the operation captures the inputs it needs. See [Data Access and Validation](Data%20Access%20and%20Validation.md#revision-checks) for revision rejection. Language-level retry is deferred in [Advanced Action Execution](../Roadmap/Advanced%20Action%20Execution.md#retry-directions-retained-for-later-implementation).
