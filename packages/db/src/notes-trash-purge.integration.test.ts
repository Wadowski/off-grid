// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { createModuleDb, withNotesTrashPurgeContext } from "./index.js";

const TRASH_PURGE_SETTING = "app.notes_trash_purge";

const queryWithTrashPurgeSetting = async (
  client: Client,
  withSetting: boolean,
  sql: string,
  params: unknown[] = [],
) => {
  await client.query("BEGIN");
  try {
    if (withSetting) {
      await client.query(`SELECT set_config('${TRASH_PURGE_SETTING}', 'on', true)`);
    }
    const { rows } = await client.query(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

describe("notes trash purge migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const userA = randomUUID();
  const familyId = randomUUID();
  const trashedNoteId = randomUUID();
  const liveNoteId = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    await db.admin.query(
      `INSERT INTO notes.note (note_id, family_id, title, version, deleted_at)
       VALUES ($1, $2, 'old', 1, now()), ($3, $2, 'live', 1, NULL)`,
      [trashedNoteId, familyId, liveNoteId],
    );
    await db.admin.query(
      "INSERT INTO notes.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true)",
      [familyId, userA],
    );
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("adds one SELECT policy on notes.note and one on notes.family_membership", async () => {
    const { rows } = await db.admin.query<{ tablename: string; cmd: string }>(
      `SELECT tablename, cmd FROM pg_policies
        WHERE schemaname = 'notes'
          AND policyname IN ('note_trash_purge_read', 'family_membership_trash_purge_read')
        ORDER BY tablename`,
    );

    expect(rows).toEqual([
      { tablename: "family_membership", cmd: "SELECT" },
      { tablename: "note", cmd: "SELECT" },
    ]);
  });

  it("reads only trashed note rows when the setting is on", async () => {
    const withSetting = await queryWithTrashPurgeSetting(
      app,
      true,
      "SELECT note_id FROM notes.note WHERE note_id = ANY($1) ORDER BY note_id",
      [[trashedNoteId, liveNoteId]],
    );
    const withoutSetting = await queryWithTrashPurgeSetting(
      app,
      false,
      "SELECT note_id FROM notes.note WHERE note_id = ANY($1)",
      [[trashedNoteId, liveNoteId]],
    );

    expect(withSetting.map((row) => row.note_id)).toEqual([trashedNoteId]);
    expect(withoutSetting).toEqual([]);
  });

  it("reads only member rows of family_membership when the setting is on", async () => {
    const withSetting = await queryWithTrashPurgeSetting(
      app,
      true,
      "SELECT family_id FROM notes.family_membership WHERE family_id = $1",
      [familyId],
    );

    expect(withSetting).toEqual([{ family_id: familyId }]);
  });

  it("does not let the setting delete a note row", async () => {
    await app.query("BEGIN");
    try {
      await app.query(`SELECT set_config('${TRASH_PURGE_SETTING}', 'on', true)`);
      await expect(
        app.query("DELETE FROM notes.note WHERE note_id = $1", [trashedNoteId]),
      ).resolves.toMatchObject({ rowCount: 0 });
    } finally {
      await app.query("ROLLBACK");
    }
  });

  it("sets the trash purge setting only inside its transaction", async () => {
    const prisma = createModuleDb(db.connectPool());
    try {
      const inPurge = await prisma.$transaction(async (tx) => {
        await withNotesTrashPurgeContext(tx);
        return tx.notesNote.findMany({ select: { noteId: true } });
      });
      const outsidePurge = await prisma.notesNote.findMany({ select: { noteId: true } });

      expect(inPurge.map((row) => row.noteId)).toEqual([trashedNoteId]);
      expect(outsidePurge).toEqual([]);
    } finally {
      await prisma.$disconnect();
    }
  });
});
