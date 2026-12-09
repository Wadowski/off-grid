// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedNote } from "../../../test/seed-personal-note.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import type { NotesActor } from "../../types.js";
import { listNoteShares } from "./list-note-shares.js";
import { shareNote } from "./share-note.js";

describe("listNoteShares", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const anna: NotesActor = { userId: annaId, familyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedUserDirectory(db.admin, benId, "Ben");
    await seedUserDirectory(db.admin, caraId, "Cara");
  });

  const sharedNote = async () => {
    const noteId = await seedNote(db.db, anna, { ownerUserId: annaId, ownerFamilyId: null });
    await shareNote(db.db, anna, noteId, { sharedWithUserId: benId, accessType: "view" });
    await shareNote(db.db, anna, noteId, { sharedWithUserId: caraId, accessType: "edit" });
    return noteId;
  };

  it("shows the owner every share with the display names", async () => {
    const noteId = await sharedNote();

    const outcome = await listNoteShares(db.db, anna, noteId);

    expect(outcome.outcome).toBe("found");
    if (outcome.outcome === "found") {
      expect(outcome.value.map((share) => [share.sharedWithDisplayName, share.accessType])).toEqual(
        [
          ["Ben", "view"],
          ["Cara", "edit"],
        ],
      );
    }
  });

  it("shows a family member every share of a family note", async () => {
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    const actor: NotesActor = { userId: annaId, familyId };
    const noteId = await seedNote(db.db, actor, { ownerUserId: null, ownerFamilyId: familyId });
    await shareNote(db.db, actor, noteId, { sharedWithUserId: caraId, accessType: "view" });

    const outcome = await listNoteShares(db.db, { userId: benId, familyId }, noteId);

    expect(outcome).toMatchObject({ outcome: "found", value: [{ sharedWithUserId: caraId }] });
  });

  it("shows a sharee only their own share", async () => {
    const noteId = await sharedNote();

    const outcome = await listNoteShares(db.db, { userId: benId, familyId: null }, noteId);

    expect(outcome).toMatchObject({ outcome: "found", value: [{ sharedWithUserId: benId }] });
  });

  it("answers not found for a note the caller cannot see", async () => {
    const noteId = await sharedNote();

    expect(await listNoteShares(db.db, { userId: randomUUID(), familyId: null }, noteId)).toEqual({
      outcome: "not-found",
    });
  });
});
