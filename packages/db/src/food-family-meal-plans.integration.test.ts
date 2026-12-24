// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const RLS_VIOLATION = /row-level security/;

describe("food family meal plans migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;
  const familyId = randomUUID();
  const admin = randomUUID();
  const editor = randomUUID();
  const viewer = randomUUID();
  const outsider = randomUUID();
  const planId = randomUUID();
  const itemId = randomUUID();
  const versionId = randomUUID();

  const actAs = async <Row extends Record<string, unknown>>(
    context: Context,
    sql: string,
    values: unknown[] = [],
  ) => {
    await app.query("BEGIN");
    try {
      await app.query("SELECT set_config('app.user_id', $1, true)", [context.userId ?? ""]);
      await app.query("SELECT set_config('app.family_id', $1, true)", [context.familyId ?? ""]);
      const result = await app.query<Row>(sql, values);
      await app.query("COMMIT");
      return result;
    } catch (error) {
      await app.query("ROLLBACK");
      throw error;
    }
  };

  const as = (userId: string): Context => ({ userId, familyId });

  const insertFamilyPlan = (userId: string, planDate: string) =>
    actAs(as(userId), "INSERT INTO food.meal_plan (id, family_id, plan_date) VALUES ($1, $2, $3)", [
      randomUUID(),
      familyId,
      planDate,
    ]);

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
    const mealId = randomUUID();
    await db.admin.query("BEGIN");
    await db.admin.query(
      `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
       VALUES ($1, $2, $3, 'porridge')`,
      [mealId, admin, versionId],
    );
    await db.admin.query(
      `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings)
       VALUES ($1, $2, 1, 'Porridge', 2)`,
      [versionId, mealId],
    );
    await db.admin.query("COMMIT");
    for (const userId of [admin, editor, viewer]) {
      await db.admin.query(
        `INSERT INTO food.family_membership (family_id, user_id, source_version, is_member)
         VALUES ($1, $2, 1, true)`,
        [familyId, userId],
      );
      await db.admin.query(
        "INSERT INTO food.user_directory (user_id, display_name, source_version) VALUES ($1, 'A', 1)",
        [userId],
      );
    }
    await db.admin.query(
      `INSERT INTO food.family_member_role (family_id, user_id, is_admin, source_version)
       VALUES ($1, $2, true, 1)`,
      [familyId, admin],
    );
    await db.admin.query(
      `INSERT INTO food.meal_plan_access (family_id, member_user_id, access_type)
       VALUES ($1, $2, 'view')`,
      [familyId, viewer],
    );
    await db.admin.query(
      "INSERT INTO food.meal_plan (id, family_id, plan_date) VALUES ($1, $2, '2026-03-01')",
      [planId, familyId],
    );
    await db.admin.query(
      `INSERT INTO food.meal_plan_item
         (id, meal_plan_id, family_id, meal_version_id, food_type, start_time, duration_minutes, servings, created_by)
       VALUES ($1, $2, $3, $4, 'lunch', '13:00', 45, 2, $5)`,
      [itemId, planId, familyId, versionId, admin],
    );
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("declares an ownership scope on every table", async () => {
    await expect(assertOwnershipScopes(db.admin, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("shows a family plan to members, a viewer included, and to nobody else", async () => {
    const plans = (userId: string) => actAs(as(userId), "SELECT id FROM food.meal_plan");

    expect((await plans(editor)).rowCount).toBe(1);
    expect((await plans(viewer)).rowCount).toBe(1);
    expect((await plans(outsider)).rowCount).toBe(0);
  });

  it("lets an editor add to the family plan and refuses a viewer and an outsider", async () => {
    await expect(insertFamilyPlan(editor, "2026-03-02")).resolves.toBeDefined();
    await expect(insertFamilyPlan(viewer, "2026-03-03")).rejects.toThrow(RLS_VIOLATION);
    await expect(insertFamilyPlan(outsider, "2026-03-04")).rejects.toThrow(RLS_VIOLATION);
  });

  it("changes and deletes nothing for a viewer", async () => {
    const updated = await actAs(as(viewer), "UPDATE food.meal_plan_item SET servings = 9");
    const deleted = await actAs(as(viewer), "DELETE FROM food.meal_plan_item");

    expect([updated.rowCount, deleted.rowCount]).toEqual([0, 0]);
  });

  it("lets only an editor name who eats an item", async () => {
    const assign = (userId: string) =>
      actAs(
        as(userId),
        `INSERT INTO food.meal_plan_item_assignee
           (meal_plan_item_id, member_user_id, family_id, servings)
         VALUES ($1, $2, $3, 0.5)`,
        [itemId, userId, familyId],
      );

    await expect(assign(editor)).resolves.toBeDefined();
    await expect(assign(viewer)).rejects.toThrow(RLS_VIOLATION);
  });

  it("lets only a family admin restrict a member", async () => {
    const restrict = (userId: string) =>
      actAs(
        as(userId),
        `INSERT INTO food.meal_plan_access (family_id, member_user_id, access_type)
         VALUES ($1, $2, 'view')`,
        [familyId, randomUUID()],
      );

    await expect(restrict(admin)).resolves.toBeDefined();
    await expect(restrict(editor)).rejects.toThrow(RLS_VIOLATION);
  });

  it("refuses a plan with both owners or none", async () => {
    const insert = (family: string | null, user: string | null) =>
      db.admin.query(
        "INSERT INTO food.meal_plan (id, family_id, user_id, plan_date) VALUES ($1, $2, $3, '2026-04-01')",
        [randomUUID(), family, user],
      );

    await expect(insert(familyId, admin)).rejects.toThrow("meal_plan_one_owner");
    await expect(insert(null, null)).rejects.toThrow("meal_plan_one_owner");
  });

  it("keeps a personal plan hidden from the other family members", async () => {
    await actAs(
      as(admin),
      "INSERT INTO food.meal_plan (id, user_id, plan_date) VALUES ($1, $2, '2026-05-01')",
      [randomUUID(), admin],
    );

    const seen = await actAs(as(editor), "SELECT id FROM food.meal_plan WHERE user_id = $1", [
      admin,
    ]);

    expect(seen.rowCount).toBe(0);
  });

  it("shows a member's name to co-members only", async () => {
    const names = (userId: string) =>
      actAs(as(userId), "SELECT user_id FROM food.user_directory WHERE user_id = $1", [admin]);

    expect((await names(editor)).rowCount).toBe(1);
    expect((await names(outsider)).rowCount).toBe(0);
  });
});
