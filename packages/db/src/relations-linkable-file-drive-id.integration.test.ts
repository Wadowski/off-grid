// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

describe("relations linkable file drive id migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  const familyHome = randomUUID();
  const driveId = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("adds a nullable uuid drive_id column to relations.linkable_file", async () => {
    const { rows } = await db.admin.query<{ data_type: string; is_nullable: string }>(
      `SELECT data_type, is_nullable FROM information_schema.columns
        WHERE table_schema = 'relations' AND table_name = 'linkable_file' AND column_name = 'drive_id'`,
    );
    expect(rows).toEqual([{ data_type: "uuid", is_nullable: "YES" }]);
  });

  it("stores a file row without a drive id, as rows from before the migration have none", async () => {
    const fileId = randomUUID();
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, is_folder, name, source_version)
       VALUES ($1, $2, NULL, false, 'Before drive id', 1)`,
      [fileId, familyHome],
    );
    const { rows } = await db.admin.query<{ drive_id: string | null }>(
      "SELECT drive_id FROM relations.linkable_file WHERE file_id = $1",
      [fileId],
    );
    expect(rows[0]?.drive_id).toBeNull();
  });

  it("stores the drive id of a file row", async () => {
    const fileId = randomUUID();
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, drive_id, is_folder, name, source_version)
       VALUES ($1, $2, NULL, $3, false, 'With drive id', 1)`,
      [fileId, familyHome, driveId],
    );
    const { rows } = await db.admin.query<{ drive_id: string }>(
      "SELECT drive_id FROM relations.linkable_file WHERE file_id = $1",
      [fileId],
    );
    expect(rows[0]?.drive_id).toBe(driveId);
  });
});
