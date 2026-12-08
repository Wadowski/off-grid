// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const NOTES_MENTIONS_SETTING = "app.notes_mentions";

const queryAs = async (
  client: Client,
  settings: { userId?: string; familyId?: string; notesMentions?: boolean },
  sql: string,
  params: unknown[] = [],
) => {
  await client.query("BEGIN");
  try {
    if (settings.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [settings.userId]);
    }
    if (settings.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [settings.familyId]);
    }
    if (settings.notesMentions) {
      await client.query(`SELECT set_config('${NOTES_MENTIONS_SETTING}', 'on', true)`);
    }
    const { rows } = await client.query(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

const insertAsUser = async (
  client: Client,
  userId: string,
  sql: string,
  params: unknown[],
): Promise<void> => {
  await client.query("BEGIN");
  try {
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    await client.query(sql, params);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

describe("notes mentions migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const authorId = randomUUID();
  const sharedEditorId = randomUUID();
  const sharedViewerId = randomUUID();
  const outsiderId = randomUUID();
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();
  const familyNoteId = randomUUID();
  const personalNoteId = randomUUID();
  const mentionedId = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    await db.admin.query(
      `INSERT INTO notes.note (note_id, family_id, title, version)
       VALUES ($1, $2, 'Family note', 1)`,
      [familyNoteId, familyId],
    );
    await db.admin.query(
      `INSERT INTO notes.note (note_id, user_id, title, version)
       VALUES ($1, $2, 'Personal note', 1)`,
      [personalNoteId, authorId],
    );
    await db.admin.query(
      `INSERT INTO notes.family_membership (family_id, user_id, source_version, is_member)
       VALUES ($1, $2, 1, true), ($1, $3, 1, true), ($4, $5, 1, true)`,
      [familyId, authorId, mentionedId, otherFamilyId, outsiderId],
    );
    await db.admin.query(
      `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, family_id)
       VALUES ($1, $2, 'edit', $3, $5), ($1, $4, 'view', $3, $5)`,
      [familyNoteId, sharedEditorId, authorId, sharedViewerId, familyId],
    );
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("adds the mention policies to the notes tables", async () => {
    const { rows } = await db.admin.query<{ policyname: string }>(
      `SELECT policyname FROM pg_policies
        WHERE schemaname = 'notes'
          AND policyname IN (
            'note_mention_owner_access', 'family_membership_mention_audience_read',
            'note_share_mention_audience_read', 'note_mention_sharee_read',
            'note_mention_sharee_insert', 'note_mention_sharee_delete')
        ORDER BY policyname`,
    );

    expect(rows.map((row) => row.policyname)).toEqual([
      "family_membership_mention_audience_read",
      "note_mention_owner_access",
      "note_mention_sharee_delete",
      "note_mention_sharee_insert",
      "note_mention_sharee_read",
      "note_share_mention_audience_read",
    ]);
  });

  it("hides another family's memberships unless the mention setting is on", async () => {
    const withoutSetting = await queryAs(
      app,
      { userId: outsiderId },
      "SELECT user_id FROM notes.family_membership WHERE family_id = $1",
      [familyId],
    );
    const withSetting = await queryAs(
      app,
      { userId: outsiderId, notesMentions: true },
      "SELECT user_id FROM notes.family_membership WHERE family_id = $1 AND is_member",
      [familyId],
    );

    expect(withoutSetting).toEqual([]);
    expect(withSetting.length).toBeGreaterThan(0);
  });

  it("lets an edit sharee record a mention on a family note", async () => {
    await insertAsUser(
      app,
      sharedEditorId,
      "INSERT INTO notes.note_mention (note_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
      [familyNoteId, mentionedId, familyId],
    );

    const rows = await db.admin.query(
      "SELECT 1 FROM notes.note_mention WHERE note_id = $1 AND mentioned_user_id = $2",
      [familyNoteId, mentionedId],
    );
    expect(rows.rowCount).toBe(1);
  });

  it("refuses a mention write from a view sharee", async () => {
    await expect(
      insertAsUser(
        app,
        sharedViewerId,
        "INSERT INTO notes.note_mention (note_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
        [familyNoteId, randomUUID(), familyId],
      ),
    ).rejects.toThrow();
  });

  it("lets the owner of a personal note record a mention", async () => {
    await insertAsUser(
      app,
      authorId,
      "INSERT INTO notes.note_mention (note_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, NULL, $3)",
      [personalNoteId, sharedEditorId, authorId],
    );

    const rows = await db.admin.query(
      "SELECT 1 FROM notes.note_mention WHERE note_id = $1 AND mentioned_user_id = $2",
      [personalNoteId, sharedEditorId],
    );
    expect(rows.rowCount).toBe(1);
  });
});
