// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";

const readFileIdsAs = async (pool: Pool, viewer: Context): Promise<string[]> => {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    if (viewer.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [viewer.familyId]);
    }
    if (viewer.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [viewer.userId]);
    }
    const { rows } = await client.query<{ file_id: string }>(
      "SELECT file_id FROM relations.linkable_file ORDER BY file_id",
    );
    await client.query("COMMIT");
    return rows.map((row) => row.file_id).sort();
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

describe("relations linkable file migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Pool;

  const familyHome = randomUUID();
  const familyOther = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const outsider = randomUUID();
  const familyFile = randomUUID();
  const annaFile = randomUUID();
  const otherFamilyFile = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = db.connectPool();
    await db.admin.query(
      `INSERT INTO relations.family_member (family_id, user_id, source_version, is_member) VALUES
         ($1, $2, 1, true), ($1, $3, 1, true), ($4, $5, 1, true)`,
      [familyHome, anna, ben, familyOther, outsider],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, is_folder, name, source_version) VALUES
         ($1, $2, NULL, false, 'Family photo', 1),
         ($3, NULL, $4, false, 'Anna private', 1),
         ($5, $6, NULL, true, 'Other folder', 1)`,
      [familyFile, familyHome, annaFile, anna, otherFamilyFile, familyOther],
    );
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("declares a family-or-user ownership scope on the table", async () => {
    const { rows } = await db.admin.query<{ comment: string }>(
      `SELECT obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'relations' AND c.relname = 'linkable_file'`,
    );
    expect(rows[0]?.comment).toBe("offgrid:scope=family-or-user");
  });

  it("rejects a file that has both an owning family and an owning user", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_file (file_id, family_id, user_id, is_folder, name, source_version)
         VALUES ($1, $2, $3, false, 'Both', 1)`,
        [randomUUID(), familyHome, anna],
      ),
    ).rejects.toThrow();
  });

  it("rejects a file that has neither an owning family nor an owning user", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_file (file_id, family_id, user_id, is_folder, name, source_version)
         VALUES ($1, NULL, NULL, false, 'Neither', 1)`,
        [randomUUID()],
      ),
    ).rejects.toThrow();
  });

  it("shows a family file to a member of its family and hides it from an outsider", async () => {
    expect(await readFileIdsAs(app, { familyId: familyHome })).toContain(familyFile);
    expect(await readFileIdsAs(app, { familyId: familyOther })).not.toContain(familyFile);
  });

  it("shows a personal file to its owner and hides it from another user", async () => {
    expect(await readFileIdsAs(app, { userId: anna })).toContain(annaFile);
    expect(await readFileIdsAs(app, { userId: ben })).not.toContain(annaFile);
  });

  it("shows no file to a user who is in no family and owns nothing", async () => {
    const visible = await readFileIdsAs(app, { userId: outsider });

    expect(visible).toEqual([]);
  });
});
