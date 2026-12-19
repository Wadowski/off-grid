// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const mealTables = ["meal", "meal_version", "meal_version_ingredient", "meal_translation"];

const immutableTables = ["meal_version", "meal_version_ingredient", "meal_translation"];

describe("food meals migration", { timeout: 120_000 }, () => {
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

  const insertIngredient = async (client: Client) => {
    const id = randomUUID();
    await client.query(
      `INSERT INTO food.ingredient (id, name, name_key, category_code, unit, created_by)
       VALUES ($1, 'Oats', 'oats', 'vegetables', 'g', $2)`,
      [id, randomUUID()],
    );
    return id;
  };

  const insertMealWithVersion = async (
    client: Client,
    overrides: { servings?: number; difficulty?: string | null; versionNumber?: number } = {},
  ) => {
    const mealId = randomUUID();
    const versionId = randomUUID();
    await client.query("BEGIN");
    try {
      await client.query(
        `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
         VALUES ($1, $2, $3, 'porridge')`,
        [mealId, randomUUID(), versionId],
      );
      await client.query(
        `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings, difficulty)
         VALUES ($1, $2, $3, 'Porridge', $4, $5)`,
        [
          versionId,
          mealId,
          overrides.versionNumber ?? 1,
          overrides.servings ?? 2,
          overrides.difficulty ?? null,
        ],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
    return { mealId, versionId };
  };

  it("keeps every table in the declared shared scope", async () => {
    await expect(assertOwnershipScopes(db.admin, DATABASE_SCHEMAS)).resolves.toBeUndefined();
    const { rows } = await db.admin.query(
      `SELECT c.relname AS name, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'food' AND c.relname = ANY($1) ORDER BY c.relname`,
      [mealTables],
    );
    expect(rows).toHaveLength(mealTables.length);
    for (const row of rows) {
      expect(row.comment).toContain("shared");
    }
  });

  it("lets the app role insert a meal and its first version in one transaction", async () => {
    const { mealId, versionId } = await insertMealWithVersion(app);

    const { rows } = await app.query(
      "SELECT current_version_id, version, archived_at FROM food.meal WHERE id = $1",
      [mealId],
    );

    expect(rows).toEqual([{ current_version_id: versionId, version: 1, archived_at: null }]);
  });

  it("refuses a meal whose current version does not exist", async () => {
    await expect(
      app.query(
        `INSERT INTO food.meal (id, created_by, current_version_id, title_key)
         VALUES ($1, $2, $3, 'porridge')`,
        [randomUUID(), randomUUID(), randomUUID()],
      ),
    ).rejects.toThrow(/foreign key/);
  });

  it("lets the app role update the meal row", async () => {
    const { mealId } = await insertMealWithVersion(app);

    await app.query("UPDATE food.meal SET archived_at = now(), version = 2 WHERE id = $1", [
      mealId,
    ]);
  });

  it("refuses the app role to delete a meal", async () => {
    const { mealId } = await insertMealWithVersion(app);

    await expect(app.query("DELETE FROM food.meal WHERE id = $1", [mealId])).rejects.toThrow(
      /permission denied/,
    );
  });

  it("refuses a second version with the same number", async () => {
    const { mealId } = await insertMealWithVersion(app);

    await expect(
      app.query(
        `INSERT INTO food.meal_version (id, meal_id, version_number, title, servings)
         VALUES ($1, $2, 1, 'Again', 1)`,
        [randomUUID(), mealId],
      ),
    ).rejects.toThrow(/meal_version_meal_id_version_number_key/);
  });

  it.each([
    ["zero servings", { servings: 0 }],
    ["too many servings", { servings: 1001 }],
    ["an unknown difficulty", { difficulty: "impossible" }],
    ["version number zero", { versionNumber: 0 }],
  ])("refuses a version with %s", async (_label, overrides) => {
    await expect(insertMealWithVersion(app, overrides)).rejects.toThrow(/check constraint/);
  });

  it("refuses a locale other than en and pl", async () => {
    const { versionId } = await insertMealWithVersion(app);

    await expect(
      app.query(
        "INSERT INTO food.meal_translation (meal_version_id, locale, title) VALUES ($1, 'de', 'Haferbrei')",
        [versionId],
      ),
    ).rejects.toThrow(/check constraint/);
  });

  it("refuses a zero quantity and a negative sort order", async () => {
    const { versionId } = await insertMealWithVersion(app);
    const ingredientId = await insertIngredient(app);
    const insertLine = (sortOrder: number, quantity: number) =>
      app.query(
        `INSERT INTO food.meal_version_ingredient (meal_version_id, sort_order, ingredient_id, quantity)
         VALUES ($1, $2, $3, $4)`,
        [versionId, sortOrder, ingredientId, quantity],
      );

    await expect(insertLine(0, 0)).rejects.toThrow(/check constraint/);
    await expect(insertLine(-1, 1)).rejects.toThrow(/check constraint/);
  });

  it("allows the same ingredient on two lines of one version", async () => {
    const { versionId } = await insertMealWithVersion(app);
    const ingredientId = await insertIngredient(app);

    for (const sortOrder of [0, 1]) {
      await app.query(
        `INSERT INTO food.meal_version_ingredient (meal_version_id, sort_order, ingredient_id, quantity)
         VALUES ($1, $2, $3, 50)`,
        [versionId, sortOrder, ingredientId],
      );
    }
  });

  it.each(immutableTables)("refuses the app role to delete rows of %s", async (table) => {
    await insertMealWithVersion(app);

    await expect(app.query(`DELETE FROM food.${table}`)).rejects.toThrow(/permission denied/);
  });

  it("refuses the app role to update a meal version", async () => {
    const { versionId } = await insertMealWithVersion(app);

    await expect(
      app.query("UPDATE food.meal_version SET title = 'Changed' WHERE id = $1", [versionId]),
    ).rejects.toThrow(/permission denied/);
  });

  it("refuses the app role to update a meal version line or translation", async () => {
    await expect(app.query("UPDATE food.meal_version_ingredient SET quantity = 1")).rejects.toThrow(
      /permission denied/,
    );
    await expect(app.query("UPDATE food.meal_translation SET title = 'x'")).rejects.toThrow(
      /permission denied/,
    );
  });
});
