# @offgrid/user-projection

Purpose: the shared part of each module's local copy of account display names. It holds the version check, the mapping from `user-created-v1` and `user-profile-updated-v1` to a name change, and the two subscription definitions.
Public API: only what `src/index.ts` exports; never import from `src/` internals.
Owner: platform team

## Use

- A module supplies `findSourceVersion` (reads its own row) and `write` (upserts it). Both take the module's transaction.
- `moduleUserNameSubscriptionsOf(prefix, runAs, db, store)` returns the `created` and `profileUpdated` subscriptions for a module on `ModuleDatabase`, with `onFailure: "halt"`. Subscriber names are `<prefix>-from-user-created` and `<prefix>-from-user-profile-updated`.
- `userNameSubscriptionsOf(options)` is the lower level for a module that handles the transaction itself.
- `applyUserNameChange(tx, change, store)` sets the row for one change.

## Rules

- A duplicate or older version is skipped. A gap throws.
- The package has no module code and no I/O of its own. Each module's table access is passed in.
