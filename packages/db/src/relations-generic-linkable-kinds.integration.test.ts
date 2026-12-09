// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Pool, PoolClient } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";

const migrationPath = new URL(
  "../prisma/migrations/20261219000000_relations_generic_linkable_kinds/migration.sql",
  import.meta.url,
);

const readAs = async (pool: Pool, viewer: Context, sql: string, params: unknown[] = []) => {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN");
    if (viewer.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [viewer.familyId]);
    }
    if (viewer.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [viewer.userId]);
    }
    const { rows } = await client.query<Record<string, string>>(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

describe("relations generic linkable kinds migration", () => {
  let db: TestDatabase;
  let app: Pool;

  const anna = randomUUID();
  const ben = randomUUID();
  const cara = randomUUID();
  const sharedNote = randomUUID();
  const removedShareNote = randomUUID();
  const folder = randomUUID();
  const calendarEvent = randomUUID();
  const file = randomUUID();
  const calendarLink = randomUUID();
  const noteLink = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = db.connectPool();
    await db.admin.query(
      `INSERT INTO relations.linkable_container (entity_type, container_id, family_id, user_id, source_version)
       VALUES ('note', $1, NULL, $2, 1)`,
      [folder, anna],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, family_id, user_id, title, source_version, container_id, links_governed_by_end)
       VALUES ('note', $1, NULL, $2, 'Shared note', 1, $3, true),
              ('note', $4, NULL, $2, 'Removed share', 1, NULL, true),
              ('calendar-event', $5, NULL, $2, 'Anna event', 1, NULL, false)`,
      [sharedNote, anna, folder, removedShareNote, calendarEvent],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_grant (entity_type, entity_id, grantee_user_id, family_id, user_id, access_type, is_removed, source_version)
       VALUES ('note', $1, $2, NULL, $3, 'view', false, 1),
              ('note', $4, $2, NULL, $3, 'view', true, 1)`,
      [sharedNote, ben, anna, removedShareNote],
    );
    await db.admin.query(
      `INSERT INTO relations.cross_entity_link (link_id, source_type, source_id, target_type, target_id, family_id, user_id, created_by)
       VALUES ($1, 'calendar-event', $2, 'file', $3, NULL, $4, $4),
              ($5, 'file', $3, 'note', $6, NULL, $4, $4)`,
      [calendarLink, calendarEvent, file, anna, noteLink, sharedNote],
    );
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  it("accepts any kind-shaped type and rejects a malformed one", async () => {
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version)
         VALUES ('list', $1, $2, 'List', 1)`,
        [randomUUID(), anna],
      ),
    ).resolves.toBeDefined();
    await expect(
      db.admin.query(
        `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version)
         VALUES ('Bad_Type', $1, $2, 'Bad', 1)`,
        [randomUUID(), anna],
      ),
    ).rejects.toThrow();
  });

  it("lets a view grantee read the shared note and hides it after the grant is removed", async () => {
    const visible = await readAs(
      app,
      { userId: ben, familyId: null },
      "SELECT entity_id FROM relations.linkable_entity WHERE entity_type = 'note'",
    );
    expect(visible.map((row) => row.entity_id)).toEqual([sharedNote]);
  });

  it("lets a grantee read the container of a shared note", async () => {
    const rows = await readAs(
      app,
      { userId: ben, familyId: null },
      "SELECT container_id FROM relations.linkable_container",
    );
    expect(rows.map((row) => row.container_id)).toEqual([folder]);
  });

  it("lets a stranger read nothing from the generic tables", async () => {
    const rows = await readAs(
      app,
      { userId: cara, familyId: null },
      "SELECT entity_id FROM relations.linkable_entity WHERE entity_type = 'note'",
    );
    expect(rows).toEqual([]);
  });

  it("shows a governed note link to its grantee and never a calendar link", async () => {
    const governed = await readAs(
      app,
      { userId: ben, familyId: null },
      "SELECT link_id FROM relations.cross_entity_link",
    );
    expect(governed.map((row) => row.link_id)).toEqual([noteLink]);
    const stranger = await readAs(
      app,
      { userId: cara, familyId: null },
      "SELECT link_id FROM relations.cross_entity_link",
    );
    expect(stranger).toEqual([]);
  });

  it("keeps a calendar event link out of reach of a grantee who is not its owner", async () => {
    const rows = await readAs(
      app,
      { userId: ben, familyId: null },
      "SELECT link_id FROM relations.cross_entity_link WHERE link_id = $1",
      [calendarLink],
    );
    expect(rows).toEqual([]);
  });

  it("copies rows of the released note tables with the same statement the migration runs", async () => {
    const noteId = randomUUID();
    const sql = readFileSync(migrationPath, "utf8");
    const copy = sql.slice(sql.indexOf("INSERT INTO relations.linkable_entity ("));
    const client = db.admin;
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO relations.linkable_note (note_id, user_id, title, folder_id, source_version) VALUES ($1, $2, 'Copied', NULL, 3)`,
        [noteId, anna],
      );
      await client.query(copy);
      const { rows } = await client.query<{
        title: string;
        source_version: number;
        links_governed_by_end: boolean;
      }>(
        `SELECT title, source_version, links_governed_by_end FROM relations.linkable_entity WHERE entity_id = $1`,
        [noteId],
      );
      await client.query("ROLLBACK");
      expect(rows).toEqual([{ title: "Copied", source_version: 3, links_governed_by_end: true }]);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
});
