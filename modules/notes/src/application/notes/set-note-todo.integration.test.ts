// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { setNoteTodo } from "./set-note-todo.js";

describe("setNoteTodo", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const caraId = randomUUID();
  const benId = randomUUID();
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
      { scope: "personal", folderId: null, title: "Tax return", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const versionOf = async (noteId: string): Promise<number> => {
    const { rows } = await db.admin.query<{ version: number }>(
      "SELECT version FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    return rows[0]?.version ?? 0;
  };

  const updatedEvents = async (): Promise<number> => {
    const { rows } = await db.admin.query(
      "SELECT 1 FROM outbox.event WHERE type = 'note-updated-v1'",
    );
    return rows.length;
  };

  it("marks a note as a to-do without an end date and raises its version by one", async () => {
    const noteId = await personalNote();

    const outcome = await setNoteTodo(db.db, anna, noteId, null);

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { todo: true, todoDueOn: null, version: 2 },
    });
    expect(await updatedEvents()).toBe(1);
  });

  it("stores the end date as a calendar day", async () => {
    const noteId = await personalNote();

    const outcome = await setNoteTodo(db.db, anna, noteId, "2026-12-20");

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { todo: true, todoDueOn: "2026-12-20" },
    });
  });

  it("changes the end date of a to-do", async () => {
    const noteId = await personalNote();
    await setNoteTodo(db.db, anna, noteId, "2026-12-20");

    const outcome = await setNoteTodo(db.db, anna, noteId, "2026-12-31");

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { todo: true, todoDueOn: "2026-12-31", version: 3 },
    });
  });

  it("changes nothing when the note is already the to-do asked for", async () => {
    const noteId = await personalNote();
    await setNoteTodo(db.db, anna, noteId, "2026-12-20");

    const outcome = await setNoteTodo(db.db, anna, noteId, "2026-12-20");

    expect(outcome).toMatchObject({ outcome: "found", value: { version: 2 } });
    expect(await versionOf(noteId)).toBe(2);
    expect(await updatedEvents()).toBe(1);
  });

  it("answers not-found for a note the person cannot see", async () => {
    const noteId = await personalNote();

    expect(await setNoteTodo(db.db, { userId: benId, familyId: null }, noteId, null)).toEqual({
      outcome: "not-found",
    });
    expect(await versionOf(noteId)).toBe(1);
  });

  it("refuses a to-do change from a person with view access", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    expect(await setNoteTodo(db.db, { userId: caraId, familyId: null }, noteId, null)).toEqual({
      outcome: "forbidden",
    });
    expect(await versionOf(noteId)).toBe(1);
  });

  it("refuses a to-do change from a person with edit access to a personal note", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'edit', $3, $3)",
      [noteId, caraId, annaId],
    );

    expect(await setNoteTodo(db.db, { userId: caraId, familyId: null }, noteId, null)).toEqual({
      outcome: "forbidden",
    });
    expect(await versionOf(noteId)).toBe(1);
  });

  it("lets a current family member flag a family note", async () => {
    const created = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Shopping", content: "", color: null },
    );
    if (created.outcome !== "found") {
      throw new Error("seed note was not created");
    }

    const outcome = await setNoteTodo(
      db.db,
      { userId: benId, familyId },
      created.value.id,
      "2026-12-20",
    );

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { todo: true, todoDueOn: "2026-12-20" },
    });
  });

  it("answers not-found for a trashed note", async () => {
    const noteId = await personalNote();
    await db.admin.query("UPDATE notes.note SET deleted_at = now() WHERE note_id = $1", [noteId]);

    expect(await setNoteTodo(db.db, anna, noteId, null)).toEqual({ outcome: "not-found" });
    expect(await versionOf(noteId)).toBe(1);
  });
});
