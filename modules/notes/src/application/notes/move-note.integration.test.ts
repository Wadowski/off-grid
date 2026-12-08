// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { createNoteFolder } from "../folders/create-note-folder.js";
import { moveNote } from "./move-note.js";

describe("moveNote", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const userId = randomUUID();
  const benId = randomUUID();
  const familyId = randomUUID();
  const actor = { userId, familyId: null };
  const personal = { ownerUserId: userId, ownerFamilyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
  });

  const personalNote = async (content = "Flour #recipes"): Promise<string> => {
    const outcome = await createNote(db.db, actor, personal, {
      scope: "personal",
      folderId: null,
      title: "Pancakes",
      content,
      color: null,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value.id;
  };

  const personalFolder = async (name: string): Promise<string> => {
    const outcome = await createNoteFolder(db.db, actor, personal, {
      scope: "personal",
      parentId: null,
      name,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value.id;
  };

  it("moves a personal note into a folder of the same owner, keeping its content and bumping its version", async () => {
    const noteId = await personalNote();
    const folderId = await personalFolder("Recipes");
    await truncateOutbox(db.admin);

    const outcome = await moveNote(db.db, actor, noteId, { folderId });

    expect(outcome).toMatchObject({
      outcome: "found",
      value: {
        crossOwnerNotice: false,
        note: { id: noteId, folderId, content: "Flour #recipes", version: 2 },
      },
    });
    const events = await db.admin.query<{ type: string }>("SELECT type FROM outbox.event");
    expect(events.rows).toEqual([{ type: "note-updated-v1" }]);
  });

  it("moves a note out of its folder when the folder is null", async () => {
    const noteId = await personalNote();
    const folderId = await personalFolder("Recipes");
    await moveNote(db.db, actor, noteId, { folderId });

    const outcome = await moveNote(db.db, actor, noteId, { folderId: null });

    expect(outcome).toMatchObject({ outcome: "found", value: { note: { folderId: null } } });
  });

  it("answers not-found for a folder of another owner", async () => {
    const noteId = await personalNote();
    const foreign = await createNoteFolder(
      db.db,
      { userId: randomUUID(), familyId: null },
      { ownerUserId: randomUUID(), ownerFamilyId: null },
      { scope: "personal", parentId: null, name: "Theirs" },
    );
    if (foreign.outcome !== "found") {
      throw new Error("foreign folder not created");
    }

    const outcome = await moveNote(db.db, actor, noteId, { folderId: foreign.value.id });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("copies a personal note into the family, removes the original and carries no shares", async () => {
    await seedFamilyMember(db.admin, familyId, userId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    const noteId = await personalNote("Breakfast #breakfast");
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, randomUUID(), userId],
    );
    await truncateOutbox(db.admin);

    const outcome = await moveNote(db.db, { userId, familyId }, noteId, {
      scope: "family",
      folderId: null,
    });

    expect(outcome).toMatchObject({
      outcome: "found",
      value: {
        crossOwnerNotice: true,
        note: { ownerFamilyId: familyId, ownerUserId: null, version: 1, tags: ["breakfast"] },
      },
    });
    const copyId = outcome.outcome === "found" ? outcome.value.note.id : "";
    expect(copyId).not.toBe(noteId);
    const remaining = await db.admin.query("SELECT 1 FROM notes.note WHERE note_id = $1", [noteId]);
    expect(remaining.rows).toEqual([]);
    const shares = await db.admin.query("SELECT 1 FROM notes.note_share WHERE note_id = $1", [
      noteId,
    ]);
    expect(shares.rows).toEqual([]);
    const events = await db.admin.query<{ type: string }>("SELECT type FROM outbox.event");
    expect(events.rows.map((row) => row.type).sort()).toEqual([
      "note-created-v1",
      "note-removed-v1",
    ]);
  });

  it("answers forbidden for a sharee with edit access to a personal note", async () => {
    const noteId = await personalNote();
    const sharee = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'edit', $3, $3)",
      [noteId, sharee, userId],
    );

    const outcome = await moveNote(db.db, { userId: sharee, familyId: null }, noteId, {
      folderId: null,
    });

    expect(outcome).toEqual({ outcome: "forbidden" });
  });

  it("answers no-family for a family scope without an active family", async () => {
    const noteId = await personalNote();

    const outcome = await moveNote(db.db, actor, noteId, { scope: "family", folderId: null });

    expect(outcome).toEqual({ outcome: "no-family" });
  });
});
