// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const mealTypeTables = ["meal_type", "meal_type_translation", "meal_meal_type"];

const seededCodes = [
  "pasta",
  "soups",
  "salads",
  "vegetarian",
  "desserts",
  "baked_dishes",
  "grilled_dishes",
];

describe("food meal types migration", { timeout: 120_000 }, () => {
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

  const insertMeal = async (client: Client) => {
    const mealId = randomUUID();
    const versionId = randomUUID();
    await client.query("BEGIN");
    try {
      await client.query(
        `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
         VALUES ($1, $2, $3, 'soup')`,
        [mealId, randomUUID(), versionId],
      );
      await client.query(
        `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings)
         VALUES ($1, $2, 1, 'Soup', 2)`,
        [versionId, mealId],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
    return mealId;
  };

  it("keeps every table in the declared shared scope", async () => {
    await expect(assertOwnershipScopes(db.admin, DATABASE_SCHEMAS)).resolves.toBeUndefined();
    const { rows } = await db.admin.query(
      `SELECT c.relname AS name, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'food' AND c.relname = ANY($1) ORDER BY c.relname`,
      [mealTypeTables],
    );
    expect(rows).toHaveLength(mealTypeTables.length);
    for (const row of rows) {
      expect(row.comment).toContain("shared");
    }
  });

  it("seeds the seven starter meal types with en and pl names", async () => {
    const { rows } = await db.admin.query(
      `SELECT mt.code, count(t.locale)::int AS locales
         FROM food.meal_type mt JOIN food.meal_type_translation t ON t.meal_type_code = mt.code
        WHERE mt.code = ANY($1) GROUP BY mt.code ORDER BY mt.code`,
      [seededCodes],
    );
    expect(rows.map((row) => row.code)).toEqual([...seededCodes].sort());
    for (const row of rows) {
      expect(row.locales).toBe(2);
    }
  });

  it("refuses a meal type code that is not lowercase snake case", async () => {
    await expect(
      db.admin.query("INSERT INTO food.meal_type (code) VALUES ('Pasta Bake')"),
    ).rejects.toThrow();
  });

  it("refuses a meal type name longer than 60 characters", async () => {
    await db.admin.query("INSERT INTO food.meal_type (code) VALUES ('long_name')");
    await expect(
      db.admin.query(
        `INSERT INTO food.meal_type_translation (meal_type_code, locale, name)
         VALUES ('long_name', 'en', $1)`,
        ["x".repeat(61)],
      ),
    ).rejects.toThrow();
  });

  it("lets a meal have many types and refuses a duplicate pair", async () => {
    const mealId = await insertMeal(db.admin);
    await db.admin.query(
      "INSERT INTO food.meal_meal_type (meal_id, meal_type_code) VALUES ($1, 'pasta'), ($1, 'vegetarian')",
      [mealId],
    );

    const { rows } = await db.admin.query(
      "SELECT meal_type_code FROM food.meal_meal_type WHERE meal_id = $1 ORDER BY meal_type_code",
      [mealId],
    );
    expect(rows.map((row) => row.meal_type_code)).toEqual(["pasta", "vegetarian"]);

    await expect(
      db.admin.query(
        "INSERT INTO food.meal_meal_type (meal_id, meal_type_code) VALUES ($1, 'pasta')",
        [mealId],
      ),
    ).rejects.toThrow();
  });

  it("refuses a meal type that does not exist", async () => {
    const mealId = await insertMeal(db.admin);
    await expect(
      db.admin.query(
        "INSERT INTO food.meal_meal_type (meal_id, meal_type_code) VALUES ($1, 'unknown_type')",
        [mealId],
      ),
    ).rejects.toThrow();
  });

  it("lets the runtime role add a type and its translation, and remove a meal's type link", async () => {
    const mealId = await insertMeal(db.admin);
    await app.query("INSERT INTO food.meal_type (code, created_by) VALUES ('tapas', $1)", [
      randomUUID(),
    ]);
    await app.query(
      "INSERT INTO food.meal_type_translation (meal_type_code, locale, name) VALUES ('tapas', 'en', 'Tapas')",
    );
    await app.query(
      "INSERT INTO food.meal_meal_type (meal_id, meal_type_code) VALUES ($1, 'tapas')",
      [mealId],
    );
    await expect(
      app.query("DELETE FROM food.meal_meal_type WHERE meal_id = $1", [mealId]),
    ).resolves.toMatchObject({ rowCount: 1 });
  });

  it("refuses the runtime role to change or delete a meal type", async () => {
    await expect(
      app.query("UPDATE food.meal_type SET created_by = NULL WHERE code = 'pasta'"),
    ).rejects.toThrow();
    await expect(app.query("DELETE FROM food.meal_type WHERE code = 'pasta'")).rejects.toThrow();
  });
});
