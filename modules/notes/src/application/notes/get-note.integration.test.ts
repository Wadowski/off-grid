// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "./create-note.js";
import { getNote } from "./get-note.js";

describe("getNote", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
  });

  const personalNoteOf = async (userId: string): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId, familyId: null },
      { ownerUserId: userId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: null,
        title: "Gift ideas",
        content: "Wooden spoon",
        color: null,
      },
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
      { scope: "family", folderId: null, title: "Weekly menu", content: "Pasta", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  it("returns a personal note to its owner with manage access", async () => {
    const noteId = await personalNoteOf(annaId);

    expect(await getNote(db.db, { userId: annaId, familyId: null }, noteId)).toMatchObject({
      outcome: "found",
      value: { id: noteId, access: "manage", version: 1 },
    });
  });

  it("returns a family note to an active member with edit access", async () => {
    const noteId = await familyNote();

    expect(await getNote(db.db, { userId: benId, familyId }, noteId)).toMatchObject({
      outcome: "found",
      value: { id: noteId, access: "edit" },
    });
  });

  it("hides a personal note from a family member", async () => {
    const noteId = await personalNoteOf(annaId);

    expect(await getNote(db.db, { userId: benId, familyId }, noteId)).toEqual({
      outcome: "not-found",
    });
  });

  it("hides a family note from someone outside the family", async () => {
    const noteId = await familyNote();

    expect(await getNote(db.db, { userId: caraId, familyId: null }, noteId)).toEqual({
      outcome: "not-found",
    });
  });

  it("hides a family note from a former member who acts without the family", async () => {
    const noteId = await familyNote();
    await db.admin.query(
      "UPDATE notes.family_membership SET is_member = false WHERE user_id = $1",
      [benId],
    );

    expect(await getNote(db.db, { userId: benId, familyId: null }, noteId)).toEqual({
      outcome: "not-found",
    });
  });

  it("returns a note shared with the caller with the share access", async () => {
    const noteId = await personalNoteOf(annaId);
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    expect(await getNote(db.db, { userId: caraId, familyId: null }, noteId)).toMatchObject({
      outcome: "found",
      value: { access: "view" },
    });
  });
});
