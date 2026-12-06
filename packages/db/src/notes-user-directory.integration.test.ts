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

describe("notes user directory migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  const userA = randomUUID();
  const userB = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    await db.admin.query(
      `INSERT INTO notes.user_directory (user_id, display_name, source_version)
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
      `SELECT obj_description('notes.user_directory'::regclass, 'pg_class') AS comment`,
    );

    expect(rows).toEqual([{ comment: "offgrid:scope=user" }]);
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("has no email column and marks an entry active by default", async () => {
    const { rows } = await db.admin.query(
      `SELECT column_name FROM information_schema.columns
        WHERE table_schema = 'notes' AND table_name = 'user_directory' ORDER BY column_name`,
    );
    const active = await db.admin.query(
      "SELECT active FROM notes.user_directory WHERE user_id = $1",
      [userA],
    );

    expect(rows.map((row) => row.column_name)).toEqual([
      "active",
      "display_name",
      "source_version",
      "user_id",
    ]);
    expect(active.rows).toEqual([{ active: true }]);
  });

  it("lets any signed-in user read every entry", async () => {
    const stranger = randomUUID();

    const rows = await queryAs(
      app,
      { userId: stranger },
      "SELECT display_name FROM notes.user_directory ORDER BY display_name",
    );

    expect(rows).toEqual([{ display_name: "Anna" }, { display_name: "Ben" }]);
  });

  it("returns nothing without a user in context", async () => {
    expect(await queryAs(app, {}, "SELECT 1 FROM notes.user_directory")).toEqual([]);
  });

  it("lets a person write only their own entry", async () => {
    const own = await queryAs(
      app,
      { userId: userA },
      "UPDATE notes.user_directory SET display_name = 'Anna K', source_version = 2 WHERE user_id = $1 RETURNING display_name",
      [userA],
    );
    const other = await queryAs(
      app,
      { userId: userA },
      "UPDATE notes.user_directory SET display_name = 'Hacked' WHERE user_id = $1 RETURNING 1",
      [userB],
    );
    const removed = await queryAs(
      app,
      { userId: userA },
      "DELETE FROM notes.user_directory WHERE user_id = $1 RETURNING 1",
      [userB],
    );

    expect(own).toEqual([{ display_name: "Anna K" }]);
    expect(other).toEqual([]);
    expect(removed).toEqual([]);
  });

  it("refuses to insert an entry for another person or without a user in context", async () => {
    const insert = (context: Context, userId: string) =>
      queryAs(
        app,
        context,
        "INSERT INTO notes.user_directory (user_id, display_name, source_version) VALUES ($1, 'X', 1)",
        [userId],
      );

    await expect(insert({ userId: userA }, randomUUID())).rejects.toThrow(/row-level security/);
    await expect(insert({}, randomUUID())).rejects.toThrow(/row-level security/);
  });

  it("rejects an empty or too long display name and a source version below 1", async () => {
    const insert = (displayName: string, sourceVersion: number) =>
      db.admin.query(
        "INSERT INTO notes.user_directory (user_id, display_name, source_version) VALUES ($1, $2, $3)",
        [randomUUID(), displayName, sourceVersion],
      );

    await expect(insert("", 1)).rejects.toThrow(/user_directory_display_name_check/);
    await expect(insert("n".repeat(101), 1)).rejects.toThrow(/user_directory_display_name_check/);
    await expect(insert("Ok", 0)).rejects.toThrow(/user_directory_source_version_check/);
  });
});
