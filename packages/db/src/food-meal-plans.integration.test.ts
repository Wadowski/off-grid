// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const planTables = ["meal_plan", "meal_plan_item"];

describe("food meal plans migration", { timeout: 120_000 }, () => {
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

  const actAs = async (userId: string, statements: (client: Client) => Promise<void>) => {
    await app.query("BEGIN");
    try {
      await app.query("SELECT set_config('app.user_id', $1, true)", [userId]);
      await statements(app);
      await app.query("COMMIT");
    } catch (error) {
      await app.query("ROLLBACK");
      throw error;
    }
  };

  const insertVersion = async (userId: string) => {
    const mealId = randomUUID();
    const versionId = randomUUID();
    await actAs(userId, async (client) => {
      await client.query(
        `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
         VALUES ($1, $2, $3, 'porridge')`,
        [mealId, userId, versionId],
      );
      await client.query(
        `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings)
         VALUES ($1, $2, 1, 'Porridge', 2)`,
        [versionId, mealId],
      );
    });
    return versionId;
  };

  const insertPlan = (userId: string, planDate = "2026-03-01") =>
    actAs(userId, async (client) => {
      await client.query(
        `INSERT INTO food.meal_plan (id, user_id, plan_date) VALUES ($1, $2, $3)`,
        [randomUUID(), userId, planDate],
      );
    });

  const insertItemInto = (userId: string, planId: string, versionId: string, foodType = "lunch") =>
    actAs(userId, async (client) => {
      await client.query(
        `INSERT INTO food.meal_plan_item
           (id, meal_plan_id, user_id, meal_version_id, food_type, start_time, duration_minutes, servings, created_by)
         VALUES ($1, $2, $3, $4, $5, '13:00', 45, 2, $3)`,
        [randomUUID(), planId, userId, versionId, foodType],
      );
    });

  it("declares the family-or-user scope on both tables", async () => {
    await expect(assertOwnershipScopes(db.admin, DATABASE_SCHEMAS)).resolves.toBeUndefined();
    const { rows } = await db.admin.query(
      `SELECT c.relname AS name, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'food' AND c.relname = ANY($1) ORDER BY c.relname`,
      [planTables],
    );
    expect(rows).toHaveLength(planTables.length);
    for (const row of rows) {
      expect(row.comment).toContain("family-or-user");
    }
  });

  it("refuses a plan with no owner or with two owners", async () => {
    await expect(
      db.admin.query(`INSERT INTO food.meal_plan (id, plan_date) VALUES ($1, '2026-03-01')`, [
        randomUUID(),
      ]),
    ).rejects.toThrow(/check constraint/);
    await expect(
      db.admin.query(
        `INSERT INTO food.meal_plan (id, user_id, family_id, plan_date) VALUES ($1, $2, $3, '2026-03-01')`,
        [randomUUID(), randomUUID(), randomUUID()],
      ),
    ).rejects.toThrow(/check constraint/);
  });

  it("refuses a second plan for the same owner and date", async () => {
    const userId = randomUUID();
    await insertPlan(userId, "2026-03-10");

    await expect(insertPlan(userId, "2026-03-10")).rejects.toThrow(/unique/);
  });

  it("refuses an unknown food type and an item for an unknown version", async () => {
    const userId = randomUUID();
    const versionId = await insertVersion(userId);
    const planId = randomUUID();
    await actAs(userId, (client) =>
      client
        .query(
          `INSERT INTO food.meal_plan (id, user_id, plan_date) VALUES ($1, $2, '2026-03-11')`,
          [planId, userId],
        )
        .then(() => undefined),
    );

    await expect(insertItemInto(userId, planId, versionId, "brunch")).rejects.toThrow(
      /check constraint/,
    );
    await expect(insertItemInto(userId, planId, randomUUID())).rejects.toThrow(/foreign key/);
  });

  it("hides another person's plan and refuses an item written into it", async () => {
    const owner = randomUUID();
    const stranger = randomUUID();
    const versionId = await insertVersion(owner);
    const planId = randomUUID();
    await actAs(owner, (client) =>
      client
        .query(
          `INSERT INTO food.meal_plan (id, user_id, plan_date) VALUES ($1, $2, '2026-03-12')`,
          [planId, owner],
        )
        .then(() => undefined),
    );

    await actAs(stranger, async (client) => {
      const { rows } = await client.query("SELECT id FROM food.meal_plan WHERE id = $1", [planId]);
      expect(rows).toEqual([]);
    });
    await expect(insertItemInto(stranger, planId, versionId)).rejects.toThrow(
      /foreign key|row-level security/,
    );
  });
});
