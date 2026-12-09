// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedNoteShare } from "../../../test/seed-note-share.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { updateNote } from "./update-note.js";

const storedMentionIds = async (db: NotesTestDatabase, noteId: string): Promise<string[]> =>
  (
    await db.admin.query<{ mentioned_user_id: string }>(
      "SELECT mentioned_user_id FROM notes.note_mention WHERE note_id = $1 ORDER BY mentioned_user_id",
      [noteId],
    )
  ).rows.map((row) => row.mentioned_user_id);

const mentionNotices = async (db: NotesTestDatabase): Promise<{ payload: unknown }[]> =>
  (
    await db.admin.query<{ payload: unknown }>(
      "SELECT payload FROM outbox.event WHERE type = 'note-mention-added-v1' ORDER BY occurred_at, id",
    )
  ).rows;

describe("note mention sync", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const authorId = randomUUID();
  const benId = randomUUID();
  const carolId = randomUUID();
  const familyId = randomUUID();
  const personalActor = { userId: authorId, familyId: null };
  const personalOwner = { ownerUserId: authorId, ownerFamilyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedUserDirectory(db.admin, authorId, "Anna");
    await seedUserDirectory(db.admin, benId, "Ben");
    await seedUserDirectory(db.admin, carolId, "Carol");
  });

  const createPersonalNote = async (content: string) => {
    const outcome = await createNote(db.db, personalActor, personalOwner, {
      scope: "personal",
      folderId: null,
      title: "Plan",
      content,
      color: null,
    });
    if (outcome.outcome !== "found") {
      throw new Error("the note was not created");
    }
    return outcome.value.id;
  };

  it("stores a mention of a sharee and publishes one notice with the author's name", async () => {
    const noteId = await createPersonalNote("Plan");
    await seedNoteShare(db.admin, noteId, benId, authorId, "view");

    await updateNote(db.db, personalActor, noteId, { expectedVersion: 1, content: "Hi @Ben" });

    expect(await storedMentionIds(db, noteId)).toEqual([benId]);
    expect(await mentionNotices(db)).toEqual([
      {
        payload: {
          noteId,
          mentionedUserId: benId,
          mentionedByUserId: authorId,
          mentionedByDisplayName: "Anna",
        },
      },
    ]);
  });

  it("publishes nothing when the same mention is saved again", async () => {
    const noteId = await createPersonalNote("Plan");
    await seedNoteShare(db.admin, noteId, benId, authorId, "view");
    await updateNote(db.db, personalActor, noteId, { expectedVersion: 1, content: "Hi @Ben" });

    await updateNote(db.db, personalActor, noteId, { expectedVersion: 2, content: "Hi @Ben!" });

    expect(await mentionNotices(db)).toHaveLength(1);
  });

  it("ignores a mention of a person outside the audience without a row or a notice", async () => {
    const noteId = await createPersonalNote("Hi @Carol");

    expect(await storedMentionIds(db, noteId)).toEqual([]);
    expect(await mentionNotices(db)).toEqual([]);
  });

  it("ignores a self mention", async () => {
    const noteId = await createPersonalNote("Note to @Anna");

    expect(await storedMentionIds(db, noteId)).toEqual([]);
    expect(await mentionNotices(db)).toEqual([]);
  });

  it("ignores a family member in a personal note the member does not share", async () => {
    await seedFamilyMember(db.admin, familyId, benId, true);
    const noteId = await createPersonalNote("Hi @Ben");

    expect(await storedMentionIds(db, noteId)).toEqual([]);
    expect(await mentionNotices(db)).toEqual([]);
  });

  it("notifies every family member mentioned in a family note with the owner family", async () => {
    await seedFamilyMember(db.admin, familyId, authorId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    const outcome = await createNote(
      db.db,
      { userId: authorId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Menu", content: "Ask @Ben", color: null },
    );

    expect(outcome.outcome).toBe("found");
    expect(await mentionNotices(db)).toEqual([
      expect.objectContaining({
        payload: expect.objectContaining({ mentionedUserId: benId }),
      }),
    ]);
    const events = await db.admin.query<{ family_id: string | null }>(
      "SELECT family_id FROM outbox.event WHERE type = 'note-mention-added-v1'",
    );
    expect(events.rows).toEqual([{ family_id: familyId }]);
  });

  it("removes a mention that is no longer in the text and notifies again when it returns", async () => {
    const noteId = await createPersonalNote("Plan");
    await seedNoteShare(db.admin, noteId, benId, authorId, "view");
    await updateNote(db.db, personalActor, noteId, { expectedVersion: 1, content: "Hi @Ben" });
    await updateNote(db.db, personalActor, noteId, { expectedVersion: 2, content: "Hi all" });

    expect(await storedMentionIds(db, noteId)).toEqual([]);

    await updateNote(db.db, personalActor, noteId, { expectedVersion: 3, content: "Hi @Ben" });

    expect(await mentionNotices(db)).toHaveLength(2);
  });

  it("does not grant the mentioned person access to the note", async () => {
    const noteId = await createPersonalNote("Plan");
    await seedNoteShare(db.admin, noteId, benId, authorId, "view");

    await updateNote(db.db, personalActor, noteId, { expectedVersion: 1, content: "Hi @Ben" });

    const shares = await db.admin.query<{ shared_with_user_id: string }>(
      "SELECT shared_with_user_id FROM notes.note_share WHERE note_id = $1",
      [noteId],
    );
    expect(shares.rows).toEqual([{ shared_with_user_id: benId }]);
  });

  it("lets an edit sharee mention the owner, and gives no notice to a person outside the audience", async () => {
    const noteId = await createPersonalNote("Plan");
    await seedNoteShare(db.admin, noteId, benId, authorId, "edit");

    await updateNote(db.db, { userId: benId, familyId: null }, noteId, {
      expectedVersion: 1,
      content: "Hi @Anna and @Carol",
    });

    expect(await storedMentionIds(db, noteId)).toEqual([authorId]);
    expect(await mentionNotices(db)).toEqual([
      {
        payload: {
          noteId,
          mentionedUserId: authorId,
          mentionedByUserId: benId,
          mentionedByDisplayName: "Ben",
        },
      },
    ]);
  });
});
