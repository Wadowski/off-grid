// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";

const readAs = async (pool: Pool, viewer: Context, sql: string): Promise<string[]> => {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    if (viewer.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [viewer.familyId]);
    }
    if (viewer.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [viewer.userId]);
    }
    const { rows } = await client.query<Record<string, string>>(sql);
    await client.query("COMMIT");
    return rows.map((row) => Object.values(row)[0] ?? "").sort();
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

describe("relations linkable note migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Pool;

  const familyHome = randomUUID();
  const familyOther = randomUUID();
  const anna = randomUUID();
  const ben = randomUUID();
  const carl = randomUUID();
  const outsider = randomUUID();
  const familyNote = randomUUID();
  const annaNote = randomUUID();
  const annaSharedNote = randomUUID();
  const annaRemovedShareNote = randomUUID();
  const annaFolder = randomUUID();
  const annaChildFolder = randomUUID();
  const familyFolder = randomUUID();

  const NOTE_IDS = "SELECT note_id FROM relations.linkable_note ORDER BY note_id";
  const FOLDER_IDS = "SELECT folder_id FROM relations.linkable_note_folder ORDER BY folder_id";
  const SHARE_NOTE_IDS =
    "SELECT note_id FROM relations.linkable_note_share ORDER BY note_id";

  beforeAll(async () => {
    db = await startTestDatabase();
    app = db.connectPool();
    await db.admin.query(
      `INSERT INTO relations.family_member (family_id, user_id, source_version, is_member) VALUES
         ($1, $2, 1, true), ($1, $3, 1, true), ($4, $5, 1, true)`,
      [familyHome, anna, ben, familyOther, outsider],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note (note_id, family_id, user_id, title, folder_id, source_version) VALUES
         ($1, $2, NULL, 'Shopping', NULL, 1),
         ($3, NULL, $4, '', $5, 1),
         ($6, NULL, $4, 'Shared with Ben', NULL, 1),
         ($7, NULL, $4, 'Shared then removed', NULL, 1)`,
      [familyNote, familyHome, annaNote, anna, annaFolder, annaSharedNote, annaRemovedShareNote],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note_share (note_id, shared_with_user_id, family_id, user_id, access_type, is_removed, source_version) VALUES
         ($1, $2, NULL, $3, 'view', false, 1),
         ($4, $2, NULL, $3, 'edit', true, 2)`,
      [annaSharedNote, ben, anna, annaRemovedShareNote],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_note_folder (folder_id, family_id, user_id, parent_id, deleted_at, source_version) VALUES
         ($1, NULL, $2, NULL, NULL, 1),
         ($3, NULL, $2, $1, NULL, 1),
         ($4, $5, NULL, NULL, NULL, 1)`,
      [annaFolder, anna, annaChildFolder, familyFolder, familyHome],
    );
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("declares a family-or-user ownership scope on each table", async () => {
    const { rows } = await db.admin.query<{ relname: string; comment: string }>(
      `SELECT c.relname, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'relations'
          AND c.relname IN ('linkable_note', 'linkable_note_share', 'linkable_note_folder')`,
    );

    expect(rows.map((row) => row.comment)).toEqual([
      "offgrid:scope=family-or-user",
      "offgrid:scope=family-or-user",
      "offgrid:scope=family-or-user",
    ]);
  });

  it("rejects a note that has both an owning family and an owning user", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_note (note_id, family_id, user_id, title, source_version)
         VALUES ($1, $2, $3, 'Both', 1)`,
        [randomUUID(), familyHome, anna],
      ),
    ).rejects.toThrow();
  });

  it("rejects a note title longer than 200 characters", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_note (note_id, family_id, title, source_version)
         VALUES ($1, $2, $3, 1)`,
        [randomUUID(), familyHome, "x".repeat(201)],
      ),
    ).rejects.toThrow();
  });

  it("accepts an empty note title", async () => {
    const [untitled] = await db.admin
      .query<{ title: string }>(
        `SELECT title FROM relations.linkable_note WHERE note_id = $1`,
        [annaNote],
      )
      .then((result) => result.rows);

    expect(untitled?.title).toBe("");
  });

  it("rejects a folder that is its own parent", async () => {
    const folderId = randomUUID();
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_note_folder (folder_id, user_id, parent_id, source_version)
         VALUES ($1, $2, $1, 1)`,
        [folderId, anna],
      ),
    ).rejects.toThrow();
  });

  it("rejects a share with an access type other than view or edit", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_note_share (note_id, shared_with_user_id, user_id, access_type, source_version)
         VALUES ($1, $2, $3, 'admin', 1)`,
        [annaNote, carl, anna],
      ),
    ).rejects.toThrow();
  });

  it("shows a family note to every member of its family and hides it from an outsider", async () => {
    expect(await readAs(app, { familyId: familyHome }, NOTE_IDS)).toContain(familyNote);
    expect(await readAs(app, { familyId: familyOther }, NOTE_IDS)).not.toContain(familyNote);
    expect(await readAs(app, { userId: outsider }, NOTE_IDS)).not.toContain(familyNote);
  });

  it("shows a personal note to its owner and hides it from another user", async () => {
    expect(await readAs(app, { userId: anna }, NOTE_IDS)).toContain(annaNote);
    expect(await readAs(app, { userId: ben }, NOTE_IDS)).not.toContain(annaNote);
  });

  it("shows a personal note to a sharee with a live share and hides it after the share is removed", async () => {
    expect(await readAs(app, { userId: ben }, NOTE_IDS)).toContain(annaSharedNote);
    expect(await readAs(app, { userId: ben }, NOTE_IDS)).not.toContain(annaRemovedShareNote);
    expect(await readAs(app, { userId: carl }, NOTE_IDS)).not.toContain(annaSharedNote);
  });

  it("shows a sharee only their own share rows", async () => {
    expect(await readAs(app, { userId: ben }, SHARE_NOTE_IDS)).toEqual(
      [annaSharedNote, annaRemovedShareNote].sort(),
    );
    expect(await readAs(app, { userId: carl }, SHARE_NOTE_IDS)).toEqual([]);
  });

  it("shows the folder rows of a sharer's tree to a sharee with a live share, and nothing else", async () => {
    expect(await readAs(app, { userId: ben }, FOLDER_IDS)).toEqual(
      [annaFolder, annaChildFolder].sort(),
    );
    expect(await readAs(app, { userId: carl }, FOLDER_IDS)).toEqual([]);
    expect(await readAs(app, { userId: anna }, FOLDER_IDS)).toEqual(
      [annaFolder, annaChildFolder].sort(),
    );
  });

  it("shows the folder rows of the sharer's tree to a view sharee added later", async () => {
    await db.admin.query(
      `INSERT INTO relations.linkable_note_share (note_id, shared_with_user_id, user_id, access_type, source_version)
       VALUES ($1, $2, $3, 'view', 1)`,
      [annaNote, carl, anna],
    );

    expect(await readAs(app, { userId: carl }, FOLDER_IDS)).toEqual(
      [annaFolder, annaChildFolder].sort(),
    );
    expect(await readAs(app, { userId: carl }, FOLDER_IDS)).not.toContain(familyFolder);
  });

  it("shows no note to a user who is in no family and owns nothing", async () => {
    expect(await readAs(app, { userId: outsider }, NOTE_IDS)).toEqual([]);
  });
});
