// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const LISTS_MENTIONS_SETTING = "app.lists_mentions";

const queryAs = async (
  client: Client,
  settings: { userId?: string; listsMentions?: boolean },
  sql: string,
  params: unknown[] = [],
) => {
  await client.query("BEGIN");
  try {
    if (settings.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [settings.userId]);
    }
    if (settings.listsMentions) {
      await client.query(`SELECT set_config('${LISTS_MENTIONS_SETTING}', 'on', true)`);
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

describe("lists mentions migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const authorId = randomUUID();
  const mentionedId = randomUUID();
  const sharedEditorId = randomUUID();
  const sharedViewerId = randomUUID();
  const outsiderId = randomUUID();
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();
  const familyListId = randomUUID();
  const personalListId = randomUUID();
  const familyItemId = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    await db.admin.query(
      `INSERT INTO lists.list (list_id, family_id, title, list_type, version)
       VALUES ($1, $2, 'Groceries', 'shopping', 1)`,
      [familyListId, familyId],
    );
    await db.admin.query(
      `INSERT INTO lists.list (list_id, user_id, title, list_type, version)
       VALUES ($1, $2, 'Personal', 'general', 1)`,
      [personalListId, authorId],
    );
    await db.admin.query(
      `INSERT INTO lists.item (item_id, list_id, list_type, family_id, text, normalized_text,
                               status, created_by_user_id, updated_by_user_id)
       VALUES ($1, $2, 'shopping', $3, 'Coffee', 'coffee', 'to_buy', $4, $4)`,
      [familyItemId, familyListId, familyId, authorId],
    );
    await db.admin.query(
      `INSERT INTO lists.family_membership (family_id, user_id, source_version, is_member)
       VALUES ($1, $2, 1, true), ($1, $3, 1, true), ($4, $5, 1, true)`,
      [familyId, authorId, mentionedId, otherFamilyId, outsiderId],
    );
    await db.admin.query(
      `INSERT INTO lists.list_access (list_id, shared_with_user_id, access_type, shared_by_user_id, family_id)
       VALUES ($1, $2, 'edit', $3, $4), ($1, $5, 'view', $3, $4)`,
      [familyListId, sharedEditorId, authorId, familyId, sharedViewerId],
    );
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("adds the mention policies to the lists tables", async () => {
    const { rows } = await db.admin.query<{ policyname: string }>(
      `SELECT policyname FROM pg_policies
        WHERE schemaname = 'lists'
          AND policyname IN (
            'family_membership_list_mention_audience_read', 'list_access_list_mention_audience_read',
            'list_mention_sharee_read', 'list_mention_sharee_insert', 'list_mention_sharee_delete',
            'item_mention_sharee_read')
        ORDER BY policyname`,
    );

    expect(rows.map((row) => row.policyname)).toEqual([
      "family_membership_list_mention_audience_read",
      "item_mention_sharee_read",
      "list_access_list_mention_audience_read",
      "list_mention_sharee_delete",
      "list_mention_sharee_insert",
      "list_mention_sharee_read",
    ]);
  });

  it("declares the mention tables as family-or-user", async () => {
    const { rows } = await db.admin.query<{ table_name: string; comment: string }>(
      `SELECT c.relname AS table_name, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'lists' AND c.relname IN ('list_mention', 'item_mention')
        ORDER BY c.relname`,
    );

    expect(rows).toEqual([
      { table_name: "item_mention", comment: "offgrid:scope=family-or-user" },
      { table_name: "list_mention", comment: "offgrid:scope=family-or-user" },
    ]);
  });

  it("hides another family's memberships unless the mention setting is on", async () => {
    const withoutSetting = await queryAs(
      app,
      { userId: outsiderId },
      "SELECT user_id FROM lists.family_membership WHERE family_id = $1",
      [familyId],
    );
    const withSetting = await queryAs(
      app,
      { userId: outsiderId, listsMentions: true },
      "SELECT user_id FROM lists.family_membership WHERE family_id = $1 AND is_member",
      [familyId],
    );

    expect(withoutSetting).toEqual([]);
    expect(withSetting.length).toBeGreaterThan(0);
  });

  it("shows another person's list shares only while the mention setting is on", async () => {
    const withoutSetting = await queryAs(
      app,
      { userId: outsiderId },
      "SELECT shared_with_user_id FROM lists.list_access WHERE list_id = $1",
      [familyListId],
    );
    const withSetting = await queryAs(
      app,
      { userId: outsiderId, listsMentions: true },
      "SELECT shared_with_user_id FROM lists.list_access WHERE list_id = $1",
      [familyListId],
    );

    expect(withoutSetting).toEqual([]);
    expect(withSetting.length).toBe(2);
  });

  it("lets an edit sharee record a title mention on a family list", async () => {
    await insertAsUser(
      app,
      sharedEditorId,
      "INSERT INTO lists.list_mention (list_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
      [familyListId, mentionedId, familyId],
    );

    const rows = await db.admin.query(
      "SELECT 1 FROM lists.list_mention WHERE list_id = $1 AND mentioned_user_id = $2",
      [familyListId, mentionedId],
    );
    expect(rows.rowCount).toBe(1);
  });

  it("refuses a title mention write from a view sharee", async () => {
    await expect(
      insertAsUser(
        app,
        sharedViewerId,
        "INSERT INTO lists.list_mention (list_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
        [familyListId, randomUUID(), familyId],
      ),
    ).rejects.toThrow();
  });

  it("refuses an item mention write from a view sharee", async () => {
    await expect(
      insertAsUser(
        app,
        sharedViewerId,
        "INSERT INTO lists.item_mention (item_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
        [familyItemId, mentionedId, familyId],
      ),
    ).rejects.toThrow();
  });

  it("lets a view sharee read the item mentions of a live item", async () => {
    await db.admin.query(
      "INSERT INTO lists.item_mention (item_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
      [familyItemId, mentionedId, familyId],
    );

    const rows = await queryAs(
      app,
      { userId: sharedViewerId },
      "SELECT mentioned_user_id FROM lists.item_mention WHERE item_id = $1",
      [familyItemId],
    );
    expect(rows.length).toBe(1);
  });

  it("lets an edit sharee record an item mention", async () => {
    const editorMentionedId = randomUUID();

    await insertAsUser(
      app,
      sharedEditorId,
      "INSERT INTO lists.item_mention (item_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
      [familyItemId, editorMentionedId, familyId],
    );

    const rows = await db.admin.query(
      "SELECT 1 FROM lists.item_mention WHERE item_id = $1 AND mentioned_user_id = $2",
      [familyItemId, editorMentionedId],
    );
    expect(rows.rowCount).toBe(1);
  });

  it("lets the owner of a personal list record a title mention", async () => {
    await insertAsUser(
      app,
      authorId,
      "INSERT INTO lists.list_mention (list_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, NULL, $3)",
      [personalListId, sharedEditorId, authorId],
    );

    const rows = await db.admin.query(
      "SELECT 1 FROM lists.list_mention WHERE list_id = $1 AND mentioned_user_id = $2",
      [personalListId, sharedEditorId],
    );
    expect(rows.rowCount).toBe(1);
  });
});
