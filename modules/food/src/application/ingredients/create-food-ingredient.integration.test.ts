// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { NewIngredient } from "../../types.js";
import { UnknownReferenceError } from "../errors/unknown-reference-error.js";
import { createFoodIngredient } from "./create-food-ingredient.js";

const oats: NewIngredient = {
  name: "Oats",
  categoryCode: "grains",
  unit: "g",
  nutrients: [
    { code: "protein", amount: 13.5 },
    { code: "fat", amount: 0 },
  ],
  allergenCodes: ["gluten"],
  dietTypeCodes: ["vegan"],
  translations: { pl: "Płatki owsiane" },
};

describe("createFoodIngredient", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  const userId = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const outboxTypes = async () =>
    (await db.admin.query<{ type: string }>("SELECT type FROM outbox.event ORDER BY id")).rows.map(
      (row) => row.type,
    );

  it("stores the ingredient at version 1 for the creator", async () => {
    const ingredient = await createFoodIngredient(db.db, userId, oats);

    expect(ingredient).toMatchObject({
      name: "Oats",
      categoryCode: "grains",
      unit: "g",
      createdBy: userId,
      archivedAt: null,
      version: 1,
      allergenCodes: ["gluten"],
      dietTypeCodes: ["vegan"],
      translations: { pl: "Płatki owsiane" },
    });
    expect(ingredient.nutrients).toEqual([
      { code: "fat", amount: 0 },
      { code: "protein", amount: 13.5 },
    ]);
  });

  it("stores no row for a nutrient that was not sent", async () => {
    const ingredient = await createFoodIngredient(db.db, userId, { ...oats, nutrients: [] });

    const rows = await db.admin.query(
      "SELECT 1 FROM food.ingredient_nutrient WHERE ingredient_id = $1",
      [ingredient.id],
    );
    expect(rows.rowCount).toBe(0);
  });

  it("writes one ingredient-created-v1 event with the ingredient in the same transaction", async () => {
    const ingredient = await createFoodIngredient(db.db, userId, oats);

    const events = await db.admin.query<{
      type: string;
      source_version: string;
      family_id: string | null;
      payload: Record<string, unknown>;
    }>("SELECT type, source_version, family_id, payload FROM outbox.event");
    expect(events.rows).toHaveLength(1);
    expect(events.rows[0]).toMatchObject({
      type: "ingredient-created-v1",
      source_version: "1",
      family_id: null,
      payload: {
        ingredientId: ingredient.id,
        name: "Oats",
        categoryCode: "grains",
        unit: "g",
        nutrients: [
          { code: "fat", amount: 0 },
          { code: "protein", amount: 13.5 },
        ],
        allergenCodes: ["gluten"],
        dietTypeCodes: ["vegan"],
        archivedAt: null,
        version: 1,
      },
    });
    expect(events.rows[0]?.payload).not.toHaveProperty("createdBy");
  });

  it.each([
    ["category", { categoryCode: "unobtainium" }],
    ["nutrient", { nutrients: [{ code: "unobtainium", amount: 1 }] }],
    ["allergen", { allergenCodes: ["unobtainium"] }],
    ["diet type", { dietTypeCodes: ["unobtainium"] }],
  ])("refuses an unknown %s and writes nothing", async (_label, overrides) => {
    await expect(
      createFoodIngredient(db.db, userId, { ...oats, ...overrides }),
    ).rejects.toBeInstanceOf(UnknownReferenceError);

    expect(await outboxTypes()).toEqual([]);
    const rows = await db.admin.query("SELECT 1 FROM food.ingredient");
    expect(rows.rowCount).toBe(0);
  });
});
