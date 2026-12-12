# 0057. Note mentions: syntax, audience, ignored mentions and notice

- **Status:** Accepted

## Context

[OG-234](https://linear.app/offgridos/issue/OG-234) lets a person mention another person in a note, and that person gets an inbox notice. [ADR 0053](0053-notes-module.md) stores mentions in `notes.note_mention`, and [ADR 0054](0054-note-sharing.md) lets sharees edit notes. Two questions were open: how a mention is written, and who may be mentioned. [ADR 0023](0023-display-names-visible-to-family-members.md) and [ADR 0054](0054-note-sharing.md) limit whose display name a person may see.

## Decision

### 1. Syntax

A mention is plain text `@Display Name`. The name is matched case-insensitively against the display names of the note's mention audience (section 2). Longest name first. The `@` must start the text or follow whitespace or punctuation, and the name must be followed by a non-name character or the end of the text. Code spans and fenced code blocks are skipped.

If two members of the audience share a display name, the mention is ambiguous and is ignored. No guess is made and no notice is sent.

A plain-text syntax needs no token format, so the web mention picker ([OG-247](https://linear.app/offgridos/issue/OG-247)) can insert the same text later without a contract change. Rejected: a `@[Name](user:uuid)` token, which leaks ids into the text and fixes a format before the picker design; resolving names across all accounts, which would tell any signed-in user who exists.

### 2. Audience

The mention audience of a note is the owner, the family members of the owning family for a family note, and every sharee with a live share, minus the author. A personal note has no family members in its audience. A trashed note is not mentionable.

Display names come from `notes.user_directory`. The notes module reads membership and shares of the note through its own tables. Read policies for this are in migration `20261217000000_notes_mentions`, gated by the transaction setting `app.notes_mentions`, which the use case sets only after it has confirmed that the caller can see the note.

### 3. Ignored mentions

A mention of a person outside the audience is ignored. The save succeeds, no mention row is stored, no event is published and no notice is sent. The response does not reveal whether that person exists. At most 50 mentions are stored per note; further ones are ignored.

### 4. Saving and notifying

Saving a note with content (create, or update with `content`) replaces that note's `note_mention` rows in the same transaction. Unchanged rows keep their `created_at`. Only a person who was not mentioned before the save gets `note-mention-added-v1`, published in the save's transaction, so a rolled-back save publishes nothing. Re-saving the same mention publishes nothing. Removing a mention and adding it again later notifies again, because the row was deleted. This is accepted.

A mention never notifies the author. A mention in a personal note notifies only a sharee of that note.

Trash, restore, pin, archive, folder moves and purge do not touch mentions. Permanent delete removes the rows through the foreign key. A move to another owner copies no mentions and sends no notice ([ADR 0053](0053-notes-module.md) section 7).

### 5. Event and notice

`note-mention-added-v1` carries `noteId`, `mentionedUserId`, `mentionedByUserId` and `mentionedByDisplayName`. The name is a snapshot taken at save time, from `notes.user_directory`. A later rename is not reflected in the notice. The event carries no note title, content or tags.

The notifications module maps the event to the inbox notice `note-mentioned` in a new category `notes`. Notice data is `{ noteId, mentionedByUserId, mentionedByDisplayName }`. The inbox id is the event id ([ADR 0026](0026-notifications-map-domain-facts.md)), so a redelivery gives one item.

The author name and the note id are visible to the recipient, who already shares the note audience with the author ([ADR 0054](0054-note-sharing.md)). The notice does not reveal the text of the note.

### 6. A mention grants nothing

A mention never grants access. The sync writes no share row and no membership row. A mentioned person who cannot see the note is never offered it through a mention.

### 7. Listing mentionable people

`GET /api/notes/:id/mentionables` returns the people the caller may mention in that note: the audience of section 2, sorted by display name, without the caller, with `userId` and `displayName` only. It returns 404 for a note the caller cannot see, 403 for a view-only sharee, as for a save, and 401 without a session. It never returns an email address.

## Consequences

- A notes module can write mentions through its own schema only. No raw SQL in routes, use cases or subscribers, and no new SECURITY DEFINER function.
- The notice reveals a display name, which is an exception to [ADR 0023](0023-display-names-visible-to-family-members.md) for the people who share a note, as [ADR 0054](0054-note-sharing.md) allows for the share picker.
- A name typed as plain text may match a mention that the author did not intend. The longest-name and ambiguity rules limit this. A mention is only ever a notice; it grants nothing.
- Name snapshots can go stale after a rename. This is accepted.
- The web picker ([OG-247](https://linear.app/offgridos/issue/OG-247)) inserts the plain text of section 1 and needed no contract change. Its matching rules are a copy in `apps/main-web/src/notes/editor/`, because the web may not import `modules/`. A change to section 1 must change both copies.
- Mention removal notices, `@all`, group mentions and backfill of existing notes are not part of this decision.
