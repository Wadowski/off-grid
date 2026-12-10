// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedNoteShare } from "../test/seed-note-share.js";
import { startNotesTestDatabase } from "../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../test/types.js";

describe("note to-do flag columns", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  const insertNote = (userId: string, todo: boolean, todoDueOn: string | null) =>
    db.admin.query(
      `INSERT INTO notes.note (note_id, user_id, todo, todo_due_on)
       VALUES (gen_random_uuid(), $1, $2, $3::date)
       RETURNING note_id`,
      [userId, todo, todoDueOn],
    );

  it("defaults the flag to false and the date to null", async () => {
    const { rows } = await db.admin.query<{
      column_name: string;
      column_default: string | null;
      is_nullable: string;
    }>(
      `SELECT column_name, column_default, is_nullable
         FROM information_schema.columns
        WHERE table_schema = 'notes' AND table_name = 'note'
          AND column_name IN ('todo', 'todo_due_on')
        ORDER BY column_name`,
    );

    expect(rows).toEqual([
      { column_name: "todo", column_default: "false", is_nullable: "NO" },
      { column_name: "todo_due_on", column_default: null, is_nullable: "YES" },
    ]);
  });

  it("accepts a flagged note with or without an end date", async () => {
    const userId = randomUUID();
    await expect(insertNote(userId, true, "2026-12-20")).resolves.toBeDefined();
    await expect(insertNote(userId, true, null)).resolves.toBeDefined();
    await expect(insertNote(userId, false, null)).resolves.toBeDefined();
  });

  it("refuses an end date on a note that is not a to-do", async () => {
    await expect(insertNote(randomUUID(), false, "2026-12-20")).rejects.toThrow(
      /note_todo_due_requires_todo_check/,
    );
  });

  it("refuses the to-do flag and the end date for a person who only shares the note", async () => {
    const ownerId = randomUUID();
    const sharee = randomUUID();
    const { rows } = await insertNote(ownerId, false, null);
    const noteId = rows[0]?.note_id as string;
    await seedNoteShare(db.admin, noteId, sharee, ownerId, "edit");

    await db.admin.query("BEGIN");
    try {
      await db.admin.query("SELECT set_config('app.user_id', $1, true)", [sharee]);
      await expect(
        db.admin.query(
          "UPDATE notes.note SET todo = true, version = version + 1 WHERE note_id = $1",
          [noteId],
        ),
      ).rejects.toThrow(/a shared editor may change only the title, the content and the color/);
    } finally {
      await db.admin.query("ROLLBACK");
    }
  });

  it("lets a shared editor change the title and bump the version", async () => {
    const ownerId = randomUUID();
    const sharee = randomUUID();
    const { rows } = await insertNote(ownerId, false, null);
    const noteId = rows[0]?.note_id as string;
    await seedNoteShare(db.admin, noteId, sharee, ownerId, "edit");

    await db.admin.query("BEGIN");
    try {
      await db.admin.query("SELECT set_config('app.user_id', $1, true)", [sharee]);
      await expect(
        db.admin.query(
          "UPDATE notes.note SET title = 'Changed', version = version + 1 WHERE note_id = $1",
          [noteId],
        ),
      ).resolves.toBeDefined();
    } finally {
      await db.admin.query("ROLLBACK");
    }
  });
});
