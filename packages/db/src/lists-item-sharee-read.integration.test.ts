// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";

const queryAs = async (client: Client, userId: string, sql: string, params: unknown[] = []) => {
  await client.query("BEGIN");
  try {
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    const { rows } = await client.query(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

describe("lists item sharee read migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  const insertList = async (ownerId: string) => {
    const listId = randomUUID();
    await db.admin.query(
      "INSERT INTO lists.list (list_id, user_id, title, list_type) VALUES ($1, $2, 'Shared', 'general')",
      [listId, ownerId],
    );
    return listId;
  };

  const insertItem = async (listId: string, ownerId: string, text: string) => {
    const itemId = randomUUID();
    await db.admin.query(
      `INSERT INTO lists.item (item_id, list_id, list_type, user_id, text, normalized_text, status, created_by_user_id, updated_by_user_id)
       VALUES ($1, $2, 'general', $3, $4, $5, 'open', $3, $3)`,
      [itemId, listId, ownerId, text, text.toLowerCase()],
    );
    return itemId;
  };

  const share = (listId: string, ownerId: string, sharedWith: string, accessType = "view") =>
    db.admin.query(
      `INSERT INTO lists.list_access (list_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
       VALUES ($1, $2, $3, $4, $4)`,
      [listId, sharedWith, accessType, ownerId],
    );

  const setup = async () => {
    const owner = randomUUID();
    const sharee = randomUUID();
    const listId = await insertList(owner);
    await share(listId, owner, sharee);
    return { owner, sharee, listId };
  };

  it("lets a sharee read the live items of a shared live list", async () => {
    const { owner, sharee, listId } = await setup();
    const itemId = await insertItem(listId, owner, "Milk");

    const rows = await queryAs(app, sharee, "SELECT item_id FROM lists.item");

    expect(rows).toEqual([{ item_id: itemId }]);
  });

  it("hides a trashed item from the sharee", async () => {
    const { owner, sharee, listId } = await setup();
    const itemId = await insertItem(listId, owner, "Milk");
    await db.admin.query("UPDATE lists.item SET deleted_at = now() WHERE item_id = $1", [itemId]);

    const rows = await queryAs(app, sharee, "SELECT item_id FROM lists.item");

    expect(rows).toEqual([]);
  });

  it("hides the items of a trashed list from the sharee", async () => {
    const { owner, sharee, listId } = await setup();
    await insertItem(listId, owner, "Milk");
    await db.admin.query("UPDATE lists.list SET deleted_at = now() WHERE list_id = $1", [listId]);

    const rows = await queryAs(app, sharee, "SELECT item_id FROM lists.item");

    expect(rows).toEqual([]);
  });

  it("hides the items from a person who has no share", async () => {
    const { owner, listId } = await setup();
    await insertItem(listId, owner, "Milk");

    const rows = await queryAs(app, randomUUID(), "SELECT item_id FROM lists.item");

    expect(rows).toEqual([]);
  });

  it("hides the items again once the share is removed", async () => {
    const { owner, sharee, listId } = await setup();
    await insertItem(listId, owner, "Milk");
    await db.admin.query("DELETE FROM lists.list_access WHERE list_id = $1", [listId]);

    const rows = await queryAs(app, sharee, "SELECT item_id FROM lists.item");

    expect(rows).toEqual([]);
  });

  const setupShared = async (accessType: "view" | "edit") => {
    const owner = randomUUID();
    const sharee = randomUUID();
    const listId = await insertList(owner);
    await share(listId, owner, sharee, accessType);
    const itemId = await insertItem(listId, owner, "Milk");
    return { owner, sharee, listId, itemId };
  };

  const addItemAs = (userId: string, listId: string, ownerId: string) =>
    queryAs(
      app,
      userId,
      `INSERT INTO lists.item (item_id, list_id, list_type, user_id, text, normalized_text, status, created_by_user_id, updated_by_user_id)
       VALUES ($1, $2, 'general', $3, 'Eggs', 'eggs', 'open', $4, $4)`,
      [randomUUID(), listId, ownerId, userId],
    );

  const changeItemAs = (userId: string, itemId: string) =>
    queryAs(
      app,
      userId,
      "UPDATE lists.item SET text = 'Changed', version = version + 1 WHERE item_id = $1 RETURNING item_id",
      [itemId],
    );

  const deleteItemAs = (userId: string, itemId: string) =>
    queryAs(app, userId, "DELETE FROM lists.item WHERE item_id = $1 RETURNING item_id", [itemId]);

  it("gives a view sharee no write access", async () => {
    const { owner, sharee, listId, itemId } = await setupShared("view");

    await expect(addItemAs(sharee, listId, owner)).rejects.toThrow();
    expect(await changeItemAs(sharee, itemId)).toEqual([]);
    expect(await deleteItemAs(sharee, itemId)).toEqual([]);
  });

  it("lets an edit sharee add and change items but not delete them", async () => {
    const { owner, sharee, listId, itemId } = await setupShared("edit");

    await addItemAs(sharee, listId, owner);
    expect(await changeItemAs(sharee, itemId)).toEqual([{ item_id: itemId }]);
    expect(await deleteItemAs(sharee, itemId)).toEqual([]);
  });

  it("refuses an edit sharee who trashes an item or moves it to another owner", async () => {
    const { sharee, itemId } = await setupShared("edit");
    const changeAs = (assignment: string, ...values: string[]) =>
      queryAs(app, sharee, `UPDATE lists.item SET ${assignment} WHERE item_id = $1`, [
        itemId,
        ...values,
      ]);

    await expect(changeAs("deleted_at = now()")).rejects.toThrow();
    await expect(changeAs("user_id = $2", sharee)).rejects.toThrow();
  });
});
