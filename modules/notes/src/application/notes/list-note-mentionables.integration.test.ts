// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedNoteShare } from "../../../test/seed-note-share.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "./create-note.js";
import { listNoteMentionables } from "./list-note-mentionables.js";

describe("listNoteMentionables", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const authorId = randomUUID();
  const benId = randomUUID();
  const claraId = randomUUID();
  const sharedEditorId = randomUUID();
  const sharedViewerId = randomUUID();
  const outsiderId = randomUUID();
  const familyId = randomUUID();

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedUserDirectory(db.admin, authorId, "Anna");
    await seedUserDirectory(db.admin, benId, "Ben");
    await seedUserDirectory(db.admin, claraId, "Clara");
    await seedUserDirectory(db.admin, sharedEditorId, "Dora");
    await seedUserDirectory(db.admin, sharedViewerId, "Eli");
    await seedUserDirectory(db.admin, outsiderId, "Finn");
  });

  const createFamilyNote = async (): Promise<string> => {
    await seedFamilyMember(db.admin, familyId, authorId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    await seedFamilyMember(db.admin, familyId, claraId, true);
    const outcome = await createNote(
      db.db,
      { userId: authorId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Menu", content: "Pasta", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const createPersonalNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: authorId, familyId: null },
      { ownerUserId: authorId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Plan", content: "Pasta", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  it("lists the family members of a family note except the caller, sorted by name", async () => {
    const noteId = await createFamilyNote();

    const outcome = await listNoteMentionables(db.db, { userId: authorId, familyId }, noteId);

    expect(outcome).toEqual({
      outcome: "found",
      value: [
        { userId: benId, displayName: "Ben" },
        { userId: claraId, displayName: "Clara" },
      ],
    });
  });

  it("lists only the sharees of a personal note", async () => {
    const noteId = await createPersonalNote();
    await seedNoteShare(db.admin, noteId, sharedEditorId, authorId, "view");

    const outcome = await listNoteMentionables(db.db, { userId: authorId, familyId: null }, noteId);

    expect(outcome).toEqual({
      outcome: "found",
      value: [{ userId: sharedEditorId, displayName: "Dora" }],
    });
  });

  it("answers not-found for a note the person cannot see", async () => {
    const noteId = await createPersonalNote();

    const outcome = await listNoteMentionables(
      db.db,
      { userId: outsiderId, familyId: null },
      noteId,
    );

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("answers forbidden for a view-only sharee", async () => {
    const noteId = await createPersonalNote();
    await seedNoteShare(db.admin, noteId, sharedViewerId, authorId, "view");

    const outcome = await listNoteMentionables(
      db.db,
      { userId: sharedViewerId, familyId: null },
      noteId,
    );

    expect(outcome).toEqual({ outcome: "forbidden" });
  });
});
