// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const queryAs = async (client: Client, owner: Context, sql: string, params: unknown[] = []) => {
  await client.query("BEGIN");
  try {
    if (owner.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [owner.userId]);
    }
    const { rows } = await client.query(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

describe("notifications user names migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  const userA = randomUUID();
  const userB = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    await db.admin.query(
      `INSERT INTO notifications.user_name (user_id, display_name, source_version)
       VALUES ($1, 'Anna', 1), ($2, 'Ben', 3)`,
      [userA, userB],
    );
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("declares user scope on the table and passes assertOwnershipScopes", async () => {
    const { rows } = await db.admin.query(
      `SELECT obj_description('notifications.user_name'::regclass, 'pg_class') AS comment`,
    );

    expect(rows).toEqual([{ comment: "offgrid:scope=user" }]);
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("has no email column", async () => {
    const { rows } = await db.admin.query(
      `SELECT column_name FROM information_schema.columns
        WHERE table_schema = 'notifications' AND table_name = 'user_name' ORDER BY column_name`,
    );

    expect(rows.map((row) => row.column_name)).toEqual([
      "display_name",
      "source_version",
      "user_id",
    ]);
  });

  it("lets any signed-in user read every name and nothing without a user", async () => {
    const stranger = randomUUID();

    const rows = await queryAs(
      app,
      { userId: stranger },
      "SELECT display_name FROM notifications.user_name ORDER BY display_name",
    );

    expect(rows).toEqual([{ display_name: "Anna" }, { display_name: "Ben" }]);
    expect(await queryAs(app, {}, "SELECT 1 FROM notifications.user_name")).toEqual([]);
  });

  it("lets a person write only their own name", async () => {
    const own = await queryAs(
      app,
      { userId: userA },
      "UPDATE notifications.user_name SET display_name = 'Anna K', source_version = 2 WHERE user_id = $1 RETURNING display_name",
      [userA],
    );
    const other = await queryAs(
      app,
      { userId: userA },
      "UPDATE notifications.user_name SET display_name = 'Hacked' WHERE user_id = $1 RETURNING 1",
      [userB],
    );

    expect(own).toEqual([{ display_name: "Anna K" }]);
    expect(other).toEqual([]);
    await expect(
      queryAs(
        app,
        { userId: userA },
        "INSERT INTO notifications.user_name (user_id, display_name, source_version) VALUES ($1, 'X', 1)",
        [randomUUID()],
      ),
    ).rejects.toThrow(/row-level security/);
  });
});
