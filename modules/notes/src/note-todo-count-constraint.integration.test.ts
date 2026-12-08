// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../test/types.js";

describe("note to-do count columns", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  const insertCounts = (openTodoCount: number, totalTodoCount: number) =>
    db.admin.query(
      `INSERT INTO notes.note (note_id, user_id, open_todo_count, total_todo_count)
       VALUES (gen_random_uuid(), gen_random_uuid(), $1, $2)`,
      [openTodoCount, totalTodoCount],
    );

  it("defaults both counts to zero and forbids nulls", async () => {
    const { rows } = await db.admin.query<{
      column_name: string;
      column_default: string;
      is_nullable: string;
    }>(
      `SELECT column_name, column_default, is_nullable
         FROM information_schema.columns
        WHERE table_schema = 'notes' AND table_name = 'note'
          AND column_name IN ('open_todo_count', 'total_todo_count')`,
    );

    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.column_default).toBe("0");
      expect(row.is_nullable).toBe("NO");
    }
  });

  it("accepts open and total counts where open is within total", async () => {
    await expect(insertCounts(1, 2)).resolves.toBeDefined();
    await expect(insertCounts(0, 0)).resolves.toBeDefined();
  });

  it("rejects more open items than total items", async () => {
    await expect(insertCounts(3, 2)).rejects.toThrow(/note_todo_count_check/);
  });

  it("rejects a negative count", async () => {
    await expect(insertCounts(-1, 0)).rejects.toThrow(/note_todo_count_check/);
  });
});
