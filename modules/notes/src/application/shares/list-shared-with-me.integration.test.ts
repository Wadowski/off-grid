// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedNote } from "../../../test/seed-personal-note.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { moveNote } from "../notes/move-note.js";
import { purgeNote } from "../notes/purge-note.js";
import { restoreNote } from "../notes/restore-note.js";
import { trashNote } from "../notes/trash-note.js";
import { listSharedWithMe } from "./list-shared-with-me.js";
import { shareNote } from "./share-note.js";
import type { NotesActor } from "../../types.js";

describe("listSharedWithMe", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const anna: NotesActor = { userId: annaId, familyId: null };
  const cara: NotesActor = { userId: caraId, familyId: null };
  const ben: NotesActor = { userId: benId, familyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedUserDirectory(db.admin, annaId, "Anna");
    await seedUserDirectory(db.admin, caraId, "Cara");
    await seedUserDirectory(db.admin, benId, "Ben");
  });

  const annaNote = (title: string) =>
    seedNote(db.db, anna, { ownerUserId: annaId, ownerFamilyId: null }, title);

  const shareWithBen = async (title: string) => {
    const noteId = await annaNote(title);
    await shareNote(db.db, anna, noteId, { sharedWithUserId: benId, accessType: "view" });
    return noteId;
  };

  const titlesSeenByBen = async () =>
    (await listSharedWithMe(db.db, ben)).flatMap((group) => group.notes.map((note) => note.title));

  it("groups shared notes by the person who shared them, with an excerpt and no content", async () => {
    await shareWithBen("Gift ideas");
    const caraNoteId = await seedNote(
      db.db,
      cara,
      { ownerUserId: caraId, ownerFamilyId: null },
      "Garden plan",
    );
    await shareNote(db.db, cara, caraNoteId, { sharedWithUserId: benId, accessType: "edit" });
    await annaNote("Not shared");

    const groups = await listSharedWithMe(db.db, ben);

    expect(
      groups.map((group) => [group.sharedByDisplayName, group.notes.map((n) => n.title)]),
    ).toEqual([
      ["Anna", ["Gift ideas"]],
      ["Cara", ["Garden plan"]],
    ]);
    expect(groups[0]?.notes[0]).toMatchObject({ excerpt: "Wooden spoon", accessType: "view" });
    expect(groups[0]?.notes[0]).not.toHaveProperty("content");
  });

  it("hides a trashed note and shows it again once restored", async () => {
    const noteId = await shareWithBen("Gift ideas");

    await trashNote(db.db, anna, noteId);
    expect(await titlesSeenByBen()).toEqual([]);

    await restoreNote(db.db, anna, noteId);
    expect(await titlesSeenByBen()).toEqual(["Gift ideas"]);
  });

  it("drops the note when it is deleted for good", async () => {
    const noteId = await shareWithBen("Gift ideas");
    await trashNote(db.db, anna, noteId);

    await purgeNote(db.db, anna, noteId);

    expect(await titlesSeenByBen()).toEqual([]);
  });

  it("keeps the share when the owner moves the note into a folder", async () => {
    const noteId = await shareWithBen("Pancakes");
    const folderId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'Recipes')",
      [folderId, annaId],
    );

    await moveNote(db.db, anna, noteId, { folderId });

    expect(await titlesSeenByBen()).toEqual(["Pancakes"]);
  });

  it("drops the share when the owner moves the note to the family", async () => {
    const noteId = await shareWithBen("Gift ideas");
    const familyId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true)",
      [familyId, annaId],
    );

    await moveNote(db.db, { userId: annaId, familyId }, noteId, {
      scope: "family",
      folderId: null,
    });

    expect(await titlesSeenByBen()).toEqual([]);
  });
});
