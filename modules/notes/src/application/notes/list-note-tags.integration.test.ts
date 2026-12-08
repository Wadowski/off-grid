// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import type { NoteRecord, NotesActor, NotesOutcome } from "../../types.js";
import { createNoteFolder } from "../folders/create-note-folder.js";
import { trashNoteFolder } from "../folders/trash-note-folder.js";
import { createNote } from "./create-note.js";
import { listNoteTags } from "./list-note-tags.js";
import { purgeNote } from "./purge-note.js";
import { restoreNote } from "./restore-note.js";
import { setNoteFlag } from "./set-note-flag.js";
import { trashNote } from "./trash-note.js";
import { updateNote } from "./update-note.js";

describe("listNoteTags", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const anna: NotesActor = { userId: annaId, familyId: null };
  const personal = { ownerUserId: annaId, ownerFamilyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const createdId = (outcome: NotesOutcome<NoteRecord>): string => {
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value.id;
  };

  const personalNote = async (content: string, folderId: string | null = null): Promise<string> =>
    createdId(
      await createNote(db.db, anna, personal, {
        scope: "personal",
        folderId,
        title: "Note",
        content,
        color: null,
      }),
    );

  const familyNote = async (content: string): Promise<string> =>
    createdId(
      await createNote(
        db.db,
        { userId: annaId, familyId },
        { ownerUserId: null, ownerFamilyId: familyId },
        { scope: "family", folderId: null, title: "Menu", content, color: null },
      ),
    );

  const folderId = async (name: string, parentId: string | null = null): Promise<string> => {
    const outcome = await createNoteFolder(db.db, anna, personal, {
      scope: "personal",
      parentId,
      name,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value.id;
  };

  it("counts the tags of the caller's live personal notes, most used first and then by name", async () => {
    await personalNote("#recipes");
    await personalNote("#recipes #gifts");
    await personalNote("#zeta");
    await personalNote("#alpha");

    expect(await listNoteTags(db.db, anna, {})).toEqual({
      outcome: "found",
      value: [
        { tag: "recipes", count: 2 },
        { tag: "alpha", count: 1 },
        { tag: "gifts", count: 1 },
        { tag: "zeta", count: 1 },
      ],
    });
  });

  it("counts the active family's notes with the personal notes by default, and each scope alone when asked", async () => {
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await personalNote("#recipes");
    await familyNote("#recipes #family");
    const withFamily = { userId: annaId, familyId };

    expect(await listNoteTags(db.db, withFamily, {})).toEqual({
      outcome: "found",
      value: [
        { tag: "recipes", count: 2 },
        { tag: "family", count: 1 },
      ],
    });
    expect(await listNoteTags(db.db, withFamily, { scope: "personal" })).toEqual({
      outcome: "found",
      value: [{ tag: "recipes", count: 1 }],
    });
    expect(await listNoteTags(db.db, withFamily, { scope: "family" })).toEqual({
      outcome: "found",
      value: [
        { tag: "family", count: 1 },
        { tag: "recipes", count: 1 },
      ],
    });
  });

  it("answers no-family for the family scope without an active family", async () => {
    expect(await listNoteTags(db.db, anna, { scope: "family" })).toEqual({
      outcome: "no-family",
    });
  });

  it("counts the tags of the notes in a folder only, not of its subfolders", async () => {
    const trips = await folderId("Trips");
    const hiking = await folderId("Hiking", trips);
    await personalNote("#camping", trips);
    await personalNote("#hike", hiking);
    await personalNote("#camping #breakfast");

    expect(await listNoteTags(db.db, anna, { folderId: trips })).toEqual({
      outcome: "found",
      value: [{ tag: "camping", count: 1 }],
    });
  });

  it("answers folder-not-found for an unknown folder, a trashed folder and a folder under a trashed one", async () => {
    const trips = await folderId("Trips");
    const hiking = await folderId("Hiking", trips);
    await trashNoteFolder(db.db, anna, trips);

    expect(await listNoteTags(db.db, anna, { folderId: randomUUID() })).toEqual({
      outcome: "folder-not-found",
    });
    expect(await listNoteTags(db.db, anna, { folderId: trips })).toEqual({
      outcome: "folder-not-found",
    });
    expect(await listNoteTags(db.db, anna, { folderId: hiking })).toEqual({
      outcome: "folder-not-found",
    });
  });

  it("does not count an archived or a trashed note, and counts it again once restored", async () => {
    const noteId = await personalNote("#gifts");
    const gifts = { tag: "gifts", count: 1 };

    await setNoteFlag(db.db, anna, noteId, "archived", true);
    expect(await listNoteTags(db.db, anna, {})).toEqual({ outcome: "found", value: [] });

    await setNoteFlag(db.db, anna, noteId, "archived", false);
    expect(await listNoteTags(db.db, anna, {})).toEqual({ outcome: "found", value: [gifts] });

    await trashNote(db.db, anna, noteId);
    expect(await listNoteTags(db.db, anna, {})).toEqual({ outcome: "found", value: [] });

    await restoreNote(db.db, anna, noteId);
    expect(await listNoteTags(db.db, anna, {})).toEqual({ outcome: "found", value: [gifts] });

    await trashNote(db.db, anna, noteId);
    await purgeNote(db.db, anna, noteId);
    expect(await listNoteTags(db.db, anna, {})).toEqual({ outcome: "found", value: [] });
  });

  it("recounts the tags when the text of a note changes", async () => {
    const noteId = await personalNote("#recipes");

    await updateNote(db.db, anna, noteId, { expectedVersion: 1, content: "#weekend" });

    expect(await listNoteTags(db.db, anna, {})).toEqual({
      outcome: "found",
      value: [{ tag: "weekend", count: 1 }],
    });
  });

  it("does not count a note only shared with the caller, nor another person's notes", async () => {
    const noteId = await personalNote("#shared");
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    expect(await listNoteTags(db.db, { userId: caraId, familyId: null }, {})).toEqual({
      outcome: "found",
      value: [],
    });
    expect(await listNoteTags(db.db, anna, {})).toEqual({
      outcome: "found",
      value: [{ tag: "shared", count: 1 }],
    });
  });
});
