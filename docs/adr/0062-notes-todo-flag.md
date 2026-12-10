# 0062. Notes to-do flag: a to-do is a flag on any note with an optional end date

- **Status:** Accepted
- **Extends:** [ADR 0053](0053-notes-module.md) section 3 (organizing flags). It does not supersede ADR 0053.

## Context

[OG-226](https://linear.app/offgridos/issue/OG-226) and the first to-do view derived a to-do from the checklist: a note with an open `- [ ]` item was in the to-do view, and ticking items in the Preview changed the list. That model answers "what is unfinished in this text", not "what do I have to do". A person cannot put a plain note on the list, cannot give a to-do a date, and a note with a checklist of shopping items would sit in the same list as a tax return.

[OG-248](https://linear.app/offgridos/issue/OG-248) asks for a to-do the person marks on any note, with an optional end date, shown in one list with the notes of the person's family. ADR 0053 already makes pinned and archived boolean flags on the note, each with its own route and version bump. A to-do fits that pattern.

## Decision

### 1. A to-do is a flag on the note

- A note has a boolean `todo`, default false, next to `pinned` and `archived`. Any note can be a to-do: plain text or one with checklist items. Checklist items do not make a to-do, and marking a note does not change its text.
- The flag is set and cleared by `PUT /notes/:id/todo` and `DELETE /notes/:id/todo`. Each route has no `expectedVersion`, bumps `version`, and publishes `note-updated-v1` with the existing payload, as pin does. No new event and no change to a released event version.
- Only the owner, or a family member for a family note, may set the flag ([ADR 0054](0054-note-sharing.md) section 2). A sharee cannot set it, and a shared note is not in the sharee's to-do view. A person who cannot see the note gets 404.

### 2. The end date is a calendar day

- The note has `todo_due_on`, a PostgreSQL `date` with no time and no time zone. A date without a time avoids the errors of timestamps across time zones. It is the end date the person chose, not a reminder.
- A database CHECK refuses a date unless `todo` is true. Clearing the flag also clears the date.
- A past date is allowed, so an overdue to-do stays visible and is labelled overdue in the client.
- Reminders and notifications for due dates are not part of this decision. They would need their own ADR for the notifications module.

### 3. The to-do view

- The to-do view is `todo=true&sort=due`. It lists the flagged, live, non-archived notes of the caller's scope, in this order: dated notes by end date ascending, then notes without a date, then newest update first. Within each group the tie-break is the note id.
- `direction=desc` reverses only the end-date part. Undated notes stay last.
- Pinned notes do not jump ahead in this view. A pinned note with a later date must not come before an overdue one.
- Archived notes keep the flag but are hidden from the view and the count, like every other list. The flag and date return with the note when it is unarchived.
- The view combines with the existing `folder`, `tag`, `pinned`, `archived` and `q` filters, which apply as ADR 0059 describes.

### 4. Checklist progress stays separate

- The checklist counts (`open_todo_count`, `total_todo_count`), the `hasOpenTodos` filter and the checklist tick route keep their meaning: they describe checklist progress. The UI labels them "checklist items" and never "to-do".
- Renaming `hasOpenTodos` is a breaking contract change and is a separate cleanup issue. It is not part of this decision.

### 5. Copy to another owner

- A move to another owner is a copy (ADR 0037). The copy keeps `todo` and `todo_due_on`. Trash and restore keep both as they are.

### Rejected alternatives

- **A to-do note type.** A type would make a note either a to-do or a note, and a person could not mark an existing note. It also splits the note list and the search by type.
- **A to-do derived from checklist items** (the first OG-226 model). It ties the list to the wording of a checklist, cannot hold a plain note or a date, and mixes progress with intent.
- **A separate to-do table.** It duplicates the note ownership, sharing and trash rules and their RLS policies.
- **A timestamp for the end date.** A timestamp needs a time zone to show a day correctly, and the person chose a day, not a moment.
- **Extending `note-updated-v1` with the flag.** No consumer needs the flag yet, and a released event version is not edited. Adding it later means a new version.

## Consequences

- One migration adds `todo` and `todo_due_on` to `notes.note`, with a CHECK and a partial index for the view. The existing RLS policies cover the new columns. The sharee update check freezes them, as it freezes the other organization columns.
- The API gains two routes and a `todo` filter and `due` sort. The notes export includes the flag and the date.
- The web to-do view changes from the checklist model to the flag model. The checklist tick control is removed from the to-do view.
