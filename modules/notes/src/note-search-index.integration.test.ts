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
});
