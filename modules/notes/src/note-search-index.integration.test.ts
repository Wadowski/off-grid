// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../test/types.js";

describe("note search index", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  it("creates a GIN index on the simple text search of title and content", async () => {
    const { rows } = await db.admin.query<{ indexdef: string }>(
      `SELECT indexdef FROM pg_indexes
        WHERE schemaname = 'notes' AND indexname = 'note_search_idx'`,
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.indexdef).toContain("USING gin");
    expect(rows[0]?.indexdef).toContain("to_tsvector");
  });

  it("uses the index for a search on a seeded set of notes", async () => {
    await db.admin.query(
      `INSERT INTO notes.note (note_id, user_id, title, content)
       SELECT gen_random_uuid(), gen_random_uuid(), 'Note ' || series,
              CASE WHEN series % 100 = 0 THEN 'needle text' ELSE 'lorem ipsum ' || series END
         FROM generate_series(1, 5000) AS series`,
    );
    await db.admin.query("ANALYZE notes.note");

    const { rows } = await db.admin.query<{ "QUERY PLAN": string }>(
      `EXPLAIN SELECT note_id FROM notes.note
        WHERE deleted_at IS NULL
          AND to_tsvector('simple', title || ' ' || content) @@ to_tsquery('simple', 'needle:*')`,
    );

    expect(rows.map((row) => row["QUERY PLAN"]).join("\n")).toContain("note_search_idx");
  });
});
