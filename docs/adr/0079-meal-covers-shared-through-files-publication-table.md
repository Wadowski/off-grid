# 0079. Meal covers are shared with the whole server through a files publication table

- **Status:** Accepted

## Context

A meal is visible to every signed-in account on the server ([ADR 0065](0065-food-data-model.md)), but its cover is a file in the creator's personal drive or in a family drive, and file access is row-level security only ([ADR 0034](0034-files-access-model-trash-and-versions.md)). Other people therefore see no cover. The food module already announces `coverFileId` in `meal-created-v1` and `meal-version-published-v1` ([ADR 0072](0072-food-meal-versions-and-forks.md)), and the subscriber gets the publisher's user id with each event. Modules talk only through versioned events, and released payloads do not change.

The meal API accepts any file id as a cover. Sharing without a check would let anyone publish a meal with another person's file id and expose that file.

## Decision

- We will let the files module share a cover. Its subscriber `files-shared-cover-from-meals` consumes both meal events, with one cursor and the default retry and dead-letter policy. The food module does not change.
- We will record a share only when, in a transaction as the publisher, the file is a regular png, jpeg, gif or webp image, neither it nor a parent folder is trashed, and the publisher can read it: it is in their personal drive, or in the family drive of a family where they are a current member. A fork event records nothing. Anything else records nothing and is not an error.
- We will store shares in `files.shared_cover` (ownership scope `user`, the publisher), one per meal version, pinned to the file version that is current when the event is handled. Deleting that file version deletes the share.
- We will add one SELECT-only policy, `shared_cover_lookup_read`, keyed on the transaction setting `app.files_shared_cover_file_id`. No existing policy is widened.
- We will add `POST /shared-covers/:id/content-tickets` for signed-in people. It reads the shares of the file, newest first, resolves the shared version as its publisher, and issues an inline content ticket ([ADR 0046](0046-streamed-file-content-through-one-time-tickets.md)) with that publisher's user id. This is a bounded step of acting as the publisher: one file, one version, read only. When no share resolves, it answers 404.
- We will send `cover.<ext>` as the file name of such a ticket, marked by the column `content_ticket.generic_name`.

Sharing of one publisher's file version ends, because access is checked when the cover is viewed, when:

- the file or a parent folder is in the trash (restoring it resumes the share);
- the file is purged, or the shared version is deleted;
- the file is moved to another owner (permanent);
- for a family file, the publisher leaves or is removed from the family, once files applies the event (accepted lag, [ADR 0034](0034-files-access-model-trash-and-versions.md)). Rejoining resumes it.

Archiving the meal, or a newer meal version that drops or changes the cover, does not end it.

We rejected:

- widening row-level security on `files.file` and `files.file_version`, because shared files would appear in browse and search, and ancestor rows would need the same access;
- copying the bytes into a public copy, because the copy survives the owner's delete and needs new sweep and purge logic;
- serving the bytes from the food module, because it breaks module boundaries;
- limiting covers to personal drives, because family photos are a normal source of covers.

## Consequences

- Every signed-in account on the server, whether or not it shares a family with the publisher, can read the bytes, type and size of the shared image version. Whoever holds the ticket URL can read it for 5 minutes. The file name, drive, family, folder, other versions and the publisher are not exposed.
- The bytes are unchanged, so metadata inside the image, such as GPS location and capture time, is shared with it. Stripping it needs image processing, which is not built.
- One family member can share a family photo without the others agreeing. Any current member can end it by moving the file to the trash. Files shows no marker on a shared photo.
- A new file version is not shown until a meal version is saved again.
- There is no backfill. The migration starts the subscriber cursor at the newest outbox event, so meals saved before the upgrade are not shared until a new version is saved.
- A new cover can show a placeholder for a moment, because events are eventually consistent.
