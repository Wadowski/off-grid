// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { restoreNote } from "./restore-note.js";
import { setNoteFlag } from "./set-note-flag.js";
import { trashNote } from "./trash-note.js";

describe("restoreNote", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const anna = { userId: annaId, familyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, benId, true);
  });

  const personalNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Gift ideas", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const trashedPersonalNote = async (): Promise<string> => {
    const noteId = await personalNote();
    await trashNote(db.db, anna, noteId);
    return noteId;
  };

  const outboxTypes = async (): Promise<string[]> => {
    const { rows } = await db.admin.query<{ type: string }>("SELECT type FROM outbox.event");
    return rows.map((row) => row.type);
  };

  it("clears deleted_at, raises the version and publishes note-updated-v1", async () => {
    const noteId = await trashedPersonalNote();
    await truncateOutbox(db.admin);

    const outcome = await restoreNote(db.db, anna, noteId);

    expect(outcome.outcome).toBe("found");
    if (outcome.outcome === "found") {
      expect(outcome.value.deletedAt).toBeNull();
      expect(outcome.value.version).toBe(3);
    }
    expect(await outboxTypes()).toEqual(["note-updated-v1"]);
  });

  it("keeps the pinned and archived flags through trash and restore", async () => {
    const noteId = await personalNote();
    await setNoteFlag(db.db, anna, noteId, "pinned", true);
    await setNoteFlag(db.db, anna, noteId, "archived", true);
    await trashNote(db.db, anna, noteId);

    const outcome = await restoreNote(db.db, anna, noteId);

    expect(outcome).toMatchObject({ outcome: "found", value: { pinned: true, archived: true } });
  });

  it("answers not-found for a note that is not in the trash", async () => {
    const noteId = await personalNote();
    await truncateOutbox(db.admin);

    const outcome = await restoreNote(db.db, anna, noteId);

    expect(outcome).toEqual({ outcome: "not-found" });
    expect(await outboxTypes()).toEqual([]);
  });

  it("lets a current family member restore a trashed family note", async () => {
    const created = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Shopping", content: "", color: null },
    );
    if (created.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    await trashNote(db.db, { userId: benId, familyId }, created.value.id);

    const outcome = await restoreNote(db.db, { userId: benId, familyId }, created.value.id);

    expect(outcome.outcome).toBe("found");
  });

  it("answers not-found for a sharee, because a trashed note is invisible to them", async () => {
    const noteId = await trashedPersonalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'edit', $3, $3)",
      [noteId, caraId, annaId],
    );

    const outcome = await restoreNote(db.db, { userId: caraId, familyId: null }, noteId);

    expect(outcome).toEqual({ outcome: "not-found" });
  });
});
