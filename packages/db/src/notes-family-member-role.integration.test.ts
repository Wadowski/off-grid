// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const queryAs = async (client: Client, userId: string, sql: string) => {
  await client.query("BEGIN");
  try {
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    const { rows } = await client.query(sql);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

describe("notes family member role migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const familyId = randomUUID();
  const adminId = randomUUID();
  const memberId = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    await db.admin.query(
      `INSERT INTO notes.family_member_role (family_id, user_id, is_admin, source_version)
       VALUES ($1, $2, true, 1), ($1, $3, false, 1)`,
      [familyId, adminId, memberId],
    );
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("declares family scope and passes assertOwnershipScopes", async () => {
    const { rows } = await db.admin.query(
      `SELECT obj_description('notes.family_member_role'::regclass, 'pg_class') AS comment`,
    );

    expect(rows).toEqual([{ comment: "offgrid:scope=family" }]);
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("lets a person read only their own role row", async () => {
    const rows = await queryAs(
      app,
      adminId,
      "SELECT user_id, is_admin FROM notes.family_member_role",
    );

    expect(rows).toEqual([{ user_id: adminId, is_admin: true }]);
  });

  it("shows nothing to a person with no row", async () => {
    const rows = await queryAs(app, randomUUID(), "SELECT user_id FROM notes.family_member_role");

    expect(rows).toEqual([]);
  });
});
