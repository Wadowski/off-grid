// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

describe("lists share version migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  const owner = randomUUID();
  const sharee = randomUUID();
  const listId = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    await db.admin.query(
      "INSERT INTO lists.list (list_id, user_id, title, list_type) VALUES ($1, $2, 'Groceries', 'general')",
      [listId, owner],
    );
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  }, 120_000);

  const insertShare = (accessType: "view" | "edit") =>
    db.admin.query(
      `INSERT INTO lists.list_access (list_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
       VALUES ($1, $2, $3, $4, $4)`,
      [listId, sharee, accessType, owner],
    );

  const storedVersion = async () => {
    const { rows } = await db.admin.query<{ version: number }>(
      "SELECT version FROM lists.list_access WHERE list_id = $1 AND shared_with_user_id = $2",
      [listId, sharee],
    );
    return rows[0]?.version;
  };

  it("creates the counter table and passes assertOwnershipScopes", async () => {
    const { rows } = await db.admin.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'lists'",
    );

    expect(rows.map((row) => row.table_name)).toContain("list_share_counter");
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("starts a share at version 1 and raises it only when the access type changes", async () => {
    await insertShare("view");
    expect(await storedVersion()).toBe(1);

    await db.admin.query("UPDATE lists.list_access SET access_type = 'view' WHERE list_id = $1", [
      listId,
    ]);
    expect(await storedVersion()).toBe(1);

    await db.admin.query("UPDATE lists.list_access SET access_type = 'edit' WHERE list_id = $1", [
      listId,
    ]);
    expect(await storedVersion()).toBe(2);
  });

  it("keeps counting upwards when a share is deleted and added again", async () => {
    await db.admin.query("DELETE FROM lists.list_access WHERE list_id = $1", [listId]);
    expect(await storedVersion()).toBeUndefined();

    await insertShare("view");

    expect(await storedVersion()).toBe(3);
  });

  it("removes the counters together with the list", async () => {
    await db.admin.query("DELETE FROM lists.list WHERE list_id = $1", [listId]);

    const counters = await db.admin.query(
      "SELECT 1 FROM lists.list_share_counter WHERE list_id = $1",
      [listId],
    );
    expect(counters.rowCount).toBe(0);
  });
});
