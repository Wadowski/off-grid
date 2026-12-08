// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "./create-note.js";
import { listNoteTrash } from "./list-note-trash.js";
import { trashNote } from "./trash-note.js";

describe("listNoteTrash", { timeout: 60_000 }, () => {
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
    await seedFamilyMember(db.admin, familyId, benId, true);
  });

  const createPersonal = async (title: string): Promise<string> => {
    const outcome = await createNote(
      db.db,
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title, content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const createFamily = async (title: string): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title, content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const list = (actor: { userId: string; familyId: string | null }, cursor?: string) =>
    listNoteTrash(db.db, actor, { limit: 50, cursor });

  it("lists only the trashed notes of the caller, newest deletedAt first, with a total", async () => {
    const trashedFirst = await createPersonal("First");
    const trashedSecond = await createPersonal("Second");
    await createPersonal("Still live");
    await trashNote(db.db, anna, trashedFirst);
    await trashNote(db.db, anna, trashedSecond);

    const outcome = await list(anna);

    expect(outcome.outcome).toBe("found");
    if (outcome.outcome !== "found") {
      return;
    }
    expect(outcome.value.total).toBe(2);
    expect(outcome.value.items.map((item) => item.id).sort()).toEqual(
      [trashedFirst, trashedSecond].sort(),
    );
    const deletedTimes = outcome.value.items.map((item) => item.deletedAt?.getTime() ?? 0);
    expect([...deletedTimes].sort((a, b) => b - a)).toEqual(deletedTimes);
  });

  it("includes trashed family notes for a member with the family active", async () => {
    const family = await createFamily("Shopping");
    await trashNote(db.db, { userId: benId, familyId }, family);

    const withFamily = await list({ userId: benId, familyId });
    const withoutFamily = await list({ userId: benId, familyId: null });

    expect(withFamily).toMatchObject({ outcome: "found", value: { total: 1 } });
    expect(withoutFamily).toMatchObject({ outcome: "found", value: { total: 0 } });
  });

  it("never lists a trashed note to a sharee", async () => {
    const noteId = await createPersonal("Shared");
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );
    await trashNote(db.db, anna, noteId);

    const outcome = await list({ userId: caraId, familyId: null });

    expect(outcome).toMatchObject({ outcome: "found", value: { total: 0, items: [] } });
  });

  it("pages with a cursor and ends with a null nextCursor", async () => {
    const first = await createPersonal("One");
    const second = await createPersonal("Two");
    await trashNote(db.db, anna, first);
    await trashNote(db.db, anna, second);

    const page = await listNoteTrash(db.db, anna, { limit: 1 });
    const nextCursor = page.outcome === "found" ? page.value.nextCursor : null;
    const rest = nextCursor === null ? null : await list(anna, nextCursor);

    expect(page).toMatchObject({ outcome: "found", value: { total: 2 } });
    expect(nextCursor).not.toBeNull();
    expect(rest).toMatchObject({ outcome: "found", value: { nextCursor: null } });
    if (rest?.outcome === "found") {
      expect(rest.value.items).toHaveLength(1);
    }
  });

  it("refuses a cursor that is not a trash cursor", async () => {
    const outcome = await list(anna, "not-a-cursor");

    expect(outcome).toEqual({ outcome: "invalid-cursor" });
  });
});
