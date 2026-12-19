// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const ingredientTables = [
  "ingredient",
  "ingredient_nutrient",
  "ingredient_allergen",
  "ingredient_diet_type",
  "ingredient_translation",
];

describe("food ingredients migration", { timeout: 120_000 }, () => {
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

  const insertIngredient = (client: Client, unit = "g") => {
    const id = randomUUID();
    return client
      .query(
        `INSERT INTO food.ingredient (id, name, name_key, category_code, unit, created_by)
         VALUES ($1, 'Oats', 'oats', 'vegetables', $2, $3)`,
        [id, unit, randomUUID()],
      )
      .then(() => id);
  };

  it("keeps every table in the declared shared scope", async () => {
    await expect(assertOwnershipScopes(db.admin, DATABASE_SCHEMAS)).resolves.toBeUndefined();
    const { rows } = await db.admin.query(
      `SELECT c.relname AS name, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'food' AND c.relname = ANY($1) ORDER BY c.relname`,
      [ingredientTables],
    );
    expect(rows).toHaveLength(ingredientTables.length);
    for (const row of rows) {
      expect(row.comment).toContain("shared");
    }
  });

  it("stores an ingredient with a known unit and category", async () => {
    const id = await insertIngredient(db.admin);

    const { rows } = await db.admin.query(
      "SELECT version, archived_at FROM food.ingredient WHERE id = $1",
      [id],
    );

    expect(rows).toEqual([{ version: 1, archived_at: null }]);
  });

  it("refuses an unknown unit", async () => {
    await expect(insertIngredient(db.admin, "cup")).rejects.toThrow();
  });

  it("refuses a negative nutrient amount", async () => {
    const id = await insertIngredient(db.admin);

    await expect(
      db.admin.query(
        "INSERT INTO food.ingredient_nutrient (ingredient_id, nutrient_code, amount) VALUES ($1, 'protein', -1)",
        [id],
      ),
    ).rejects.toThrow();
  });

  it("refuses a locale other than en and pl", async () => {
    const id = await insertIngredient(db.admin);

    await expect(
      db.admin.query(
        "INSERT INTO food.ingredient_translation (ingredient_id, locale, name) VALUES ($1, 'de', 'Hafer')",
        [id],
      ),
    ).rejects.toThrow();
  });

  it("lets the app role write ingredients and their sets", async () => {
    const id = await insertIngredient(app);

    await app.query("UPDATE food.ingredient SET version = 2 WHERE id = $1", [id]);
    await app.query(
      "INSERT INTO food.ingredient_nutrient (ingredient_id, nutrient_code, amount) VALUES ($1, 'protein', 0)",
      [id],
    );
    await app.query("DELETE FROM food.ingredient_nutrient WHERE ingredient_id = $1", [id]);
    await app.query(
      "INSERT INTO food.ingredient_allergen (ingredient_id, allergen_code) VALUES ($1, 'gluten')",
      [id],
    );
    await app.query("DELETE FROM food.ingredient_allergen WHERE ingredient_id = $1", [id]);
  });

  it("refuses the app role to delete an ingredient", async () => {
    const id = await insertIngredient(app);

    await expect(app.query("DELETE FROM food.ingredient WHERE id = $1", [id])).rejects.toThrow(
      /permission denied/,
    );
  });
});
