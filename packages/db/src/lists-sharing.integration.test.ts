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
    if (owner.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [owner.familyId]);
    }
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

describe("lists sharing migration", { timeout: 120_000 }, () => {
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

  const insertList = async (owner: Context, title = "Shared list", archived = false) => {
    const listId = randomUUID();
    await db.admin.query(
      "INSERT INTO lists.list (list_id, family_id, user_id, title, list_type, archived) VALUES ($1, $2, $3, $4, 'general', $5)",
      [listId, owner.familyId ?? null, owner.userId ?? null, title, archived],
    );
    return listId;
  };

  const insertShare = (
    listId: string,
    owner: Context,
    sharedWith: string,
    accessType: "view" | "edit",
    sharedBy = owner.userId ?? randomUUID(),
  ) =>
    db.admin.query(
      `INSERT INTO lists.list_access (list_id, shared_with_user_id, access_type, shared_by_user_id, family_id, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [listId, sharedWith, accessType, sharedBy, owner.familyId ?? null, owner.userId ?? null],
    );

  const seedMembership = async (familyId: string, userId: string, isAdmin = false) => {
    await db.admin.query(
      "INSERT INTO lists.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true)",
      [familyId, userId],
    );
    await db.admin.query(
      "INSERT INTO lists.family_member_role (family_id, user_id, is_admin, source_version) VALUES ($1, $2, $3, 1)",
      [familyId, userId, isAdmin],
    );
  };

  const sharedList = async (accessType: "view" | "edit") => {
    const owner = randomUUID();
    const sharee = randomUUID();
    const listId = await insertList({ userId: owner });
    await insertShare(listId, { userId: owner }, sharee, accessType);
    return { owner, sharee, listId };
  };

  it("creates the sharing tables and passes assertOwnershipScopes", async () => {
    const { rows } = await db.admin.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'lists'",
    );

    expect(rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining(["list_access", "family_member_role", "user_directory"]),
    );
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("has exactly one security definer function in the lists schema, owned by the migrator with a pinned search path", async () => {
    const { rows } = await db.admin.query(
      `SELECT p.proname, p.provolatile, pg_get_userbyid(p.proowner) AS owner, p.proconfig,
              pg_get_function_result(p.oid) AS result,
              pg_get_function_identity_arguments(p.oid) AS args,
              has_function_privilege('offgrid_app', p.oid, 'EXECUTE') AS app_can_execute
         FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'lists' AND p.prosecdef`,
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      proname: "can_insert_list_share",
      provolatile: "s",
      owner: "offgrid_migrator",
      result: "boolean",
      args: "p_list_id uuid, p_shared_with_user_id uuid",
      app_can_execute: true,
    });
    expect(rows[0].proconfig).toEqual(["search_path=lists, pg_temp"]);
  });

  it("lets a view sharee read the list and their own share, and nothing else", async () => {
    const { sharee, listId } = await sharedList("view");
    await insertList({ userId: randomUUID() }, "Not shared");

    const lists = await queryAs(app, { userId: sharee }, "SELECT list_id FROM lists.list");
    const shares = await queryAs(
      app,
      { userId: sharee },
      "SELECT list_id, access_type FROM lists.list_access",
    );

    expect(lists).toEqual([{ list_id: listId }]);
    expect(shares).toEqual([{ list_id: listId, access_type: "view" }]);
  });

  it("hides a trashed list from its sharee", async () => {
    const { sharee, listId } = await sharedList("view");
    await db.admin.query("UPDATE lists.list SET deleted_at = now() WHERE list_id = $1", [listId]);

    const lists = await queryAs(app, { userId: sharee }, "SELECT list_id FROM lists.list");

    expect(lists).toEqual([]);
  });

  it("refuses a view sharee's update of the list", async () => {
    const { sharee, listId } = await sharedList("view");

    const rows = await queryAs(
      app,
      { userId: sharee },
      "UPDATE lists.list SET title = 'Changed' WHERE list_id = $1 RETURNING list_id",
      [listId],
    );

    expect(rows).toEqual([]);
  });

  it("lets an edit sharee change the title and nothing else", async () => {
    const { sharee, listId } = await sharedList("edit");

    const [renamed] = await queryAs(
      app,
      { userId: sharee },
      "UPDATE lists.list SET title = 'Renamed', version = version + 1, updated_at = now() WHERE list_id = $1 RETURNING title",
      [listId],
    );

    expect(renamed).toEqual({ title: "Renamed" });
    await expect(
      queryAs(
        app,
        { userId: sharee },
        "UPDATE lists.list SET archived = true, version = version + 1 WHERE list_id = $1",
        [listId],
      ),
    ).rejects.toThrow(/a shared editor may change only the title/);
    await expect(
      queryAs(
        app,
        { userId: sharee },
        "UPDATE lists.list SET title = 'Skipped', version = version + 2 WHERE list_id = $1",
        [listId],
      ),
    ).rejects.toThrow(/a shared editor may change only the title/);
  });

  it("refuses a sharee who tries to delete the list", async () => {
    const { sharee, listId } = await sharedList("edit");

    const rows = await queryAs(
      app,
      { userId: sharee },
      "DELETE FROM lists.list WHERE list_id = $1 RETURNING list_id",
      [listId],
    );

    expect(rows).toEqual([]);
  });

  it("removes the shares with the list", async () => {
    const { listId } = await sharedList("view");

    await db.admin.query("DELETE FROM lists.list WHERE list_id = $1", [listId]);
    const { rows } = await db.admin.query("SELECT 1 FROM lists.list_access WHERE list_id = $1", [
      listId,
    ]);

    expect(rows).toEqual([]);
  });

  it("lets only the owner insert a share, never for themselves or a family member", async () => {
    const owner = randomUUID();
    const sharee = randomUUID();
    const listId = await insertList({ userId: owner });
    const insertAs = (userId: string, sharedWith: string) =>
      queryAs(
        app,
        { userId },
        `INSERT INTO lists.list_access (list_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
         VALUES ($1, $2, 'view', $3, $4) RETURNING list_id`,
        [listId, sharedWith, userId, owner],
      );

    await expect(insertAs(owner, sharee)).resolves.toEqual([{ list_id: listId }]);
    await expect(insertAs(owner, owner)).rejects.toThrow(/row-level security/);
    await expect(insertAs(sharee, randomUUID())).rejects.toThrow(/row-level security/);
  });

  it("answers can_insert_list_share with a boolean only, for any ids", async () => {
    const owner = randomUUID();
    const listId = await insertList({ userId: owner });

    const { rows } = await queryAs(
      app,
      { userId: randomUUID() },
      "SELECT lists.can_insert_list_share($1, $2) AS allowed",
      [listId, randomUUID()],
    );

    expect(rows).toEqual([{ allowed: false }]);
  });

  it("lets a family admin change a family share but not a member who is not admin", async () => {
    const familyId = randomUUID();
    const admin = randomUUID();
    const member = randomUUID();
    const sharee = randomUUID();
    await seedMembership(familyId, admin, true);
    await seedMembership(familyId, member, false);
    const listId = await insertList({ familyId, userId: null }, "Family list");
    await insertShare(listId, { familyId }, sharee, "view", randomUUID());

    const memberUpdate = await queryAs(
      app,
      { familyId, userId: member },
      "UPDATE lists.list_access SET access_type = 'edit' WHERE list_id = $1 RETURNING list_id",
      [listId],
    );
    const adminUpdate = await queryAs(
      app,
      { familyId, userId: admin },
      "UPDATE lists.list_access SET access_type = 'edit' WHERE list_id = $1 RETURNING list_id",
      [listId],
    );

    expect(memberUpdate).toEqual([]);
    expect(adminUpdate).toEqual([{ list_id: listId }]);
  });

  it("deletes only family shares in the former-member cleanup context", async () => {
    const familyId = randomUUID();
    const leaver = randomUUID();
    const sharee = randomUUID();
    const familyListId = await insertList({ familyId, userId: null }, "Family list");
    await insertShare(familyListId, { familyId }, sharee, "view", leaver);
    const personalOwner = randomUUID();
    const personalListId = await insertList({ userId: personalOwner });
    await insertShare(personalListId, { userId: personalOwner }, sharee, "view");

    await app.query("BEGIN");
    await app.query("SELECT set_config('app.lists_former_member_cleanup', 'on', true)");
    await app.query("DELETE FROM lists.list_access WHERE shared_by_user_id = $1", [leaver]);
    await app.query("COMMIT");
    const remaining = await db.admin.query<{ list_id: string }>(
      "SELECT list_id FROM lists.list_access WHERE list_id IN ($1, $2)",
      [familyListId, personalListId],
    );

    expect(remaining.rows.map((row) => row.list_id)).toEqual([personalListId]);
  });
});
