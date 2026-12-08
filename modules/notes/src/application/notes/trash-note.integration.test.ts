// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { trashNote } from "./trash-note.js";

describe("trashNote", { timeout: 60_000 }, () => {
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

  const familyNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Shopping", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const shareWithView = async (noteId: string, sharedWithUserId: string): Promise<void> => {
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, sharedWithUserId, annaId],
    );
  };

  const trashedRow = async (noteId: string) => {
    const { rows } = await db.admin.query<{ deleted_at: Date | null; version: number }>(
      "SELECT deleted_at, version FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    return rows[0];
  };

  const outboxTypes = async (): Promise<string[]> => {
    const { rows } = await db.admin.query<{ type: string }>("SELECT type FROM outbox.event");
    return rows.map((row) => row.type);
  };

  it("sets deleted_at, raises the version and publishes note-updated-v1 for the owner", async () => {
    const noteId = await personalNote();

    const outcome = await trashNote(db.db, anna, noteId);

    expect(outcome.outcome).toBe("found");
    const row = await trashedRow(noteId);
    expect(row?.deleted_at).not.toBeNull();
    expect(row?.version).toBe(2);
    expect(await outboxTypes()).toContain("note-updated-v1");
  });

  it("lets a current family member trash a family note", async () => {
    const noteId = await familyNote();

    const outcome = await trashNote(db.db, { userId: benId, familyId }, noteId);

    expect(outcome.outcome).toBe("found");
    expect((await trashedRow(noteId))?.deleted_at).not.toBeNull();
  });

  it("lets a family member trash a family note before the membership projection has her row", async () => {
    const noteId = await familyNote();

    const outcome = await trashNote(db.db, { userId: caraId, familyId }, noteId);

    expect(outcome.outcome).toBe("found");
    expect((await trashedRow(noteId))?.deleted_at).not.toBeNull();
  });

  it("refuses a sharee with view access to a live note with forbidden", async () => {
    const noteId = await personalNote();
    await shareWithView(noteId, benId);

    const outcome = await trashNote(db.db, { userId: benId, familyId: null }, noteId);

    expect(outcome).toEqual({ outcome: "forbidden" });
    expect((await trashedRow(noteId))?.deleted_at).toBeNull();
  });

  it("answers not-found for a person who cannot see the note", async () => {
    const noteId = await personalNote();

    const outcome = await trashNote(db.db, { userId: caraId, familyId: null }, noteId);

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("answers not-found for a note that is already in the trash", async () => {
    const noteId = await personalNote();
    await trashNote(db.db, anna, noteId);
    await truncateOutbox(db.admin);

    const outcome = await trashNote(db.db, anna, noteId);

    expect(outcome).toEqual({ outcome: "not-found" });
    expect(await outboxTypes()).toEqual([]);
  });
});
