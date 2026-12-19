// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { MealIngredientUnusableError } from "../errors/meal-ingredient-unusable-error.js";
import { archiveFoodIngredient } from "../ingredients/archive-food-ingredient.js";
import { createFoodMeal } from "./create-food-meal.js";

describe("createFoodMeal", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  const creator = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const outbox = async () =>
    (
      await db.admin.query<{ type: string; source_version: string; payload: unknown }>(
        "SELECT type, source_version, payload FROM outbox.event ORDER BY id",
      )
    ).rows;

  it("stores the meal at version 1, owned by the creator", async () => {
    const ingredientId = await createTestIngredient(db);

    const meal = await createFoodMeal(db.db, creator, buildMealContent(ingredientId));

    expect(meal).toMatchObject({
      createdBy: creator,
      forkedFrom: null,
      archivedAt: null,
      version: 1,
      currentVersion: {
        versionNumber: 1,
        title: "Porridge",
        description: "Warm oats",
        servings: 2,
        prepMinutes: 5,
        cookMinutes: 10,
        difficulty: "easy",
        coverFileId: null,
        ingredients: [{ ingredientId, quantity: 50, note: "rolled", optional: false }],
        translations: { pl: { title: "Owsianka", description: null } },
      },
    });
  });

  it("keeps the order of the ingredient lines and allows a repeated ingredient", async () => {
    const oats = await createTestIngredient(db);
    const milk = await createTestIngredient(db, "Milk");

    const meal = await createFoodMeal(
      db.db,
      creator,
      buildMealContent(oats, {
        ingredients: [
          { ingredientId: milk, quantity: 200, note: null, optional: false },
          { ingredientId: oats, quantity: 40, note: "sauce", optional: false },
          { ingredientId: oats, quantity: 10, note: "topping", optional: true },
        ],
      }),
    );

    expect(
      meal.currentVersion.ingredients.map((line) => [line.ingredientId, line.quantity]),
    ).toEqual([
      [milk, 200],
      [oats, 40],
      [oats, 10],
    ]);
  });

  it("writes one meal-created-v1 event in the same transaction", async () => {
    const ingredientId = await createTestIngredient(db);
    await db.admin.query("TRUNCATE outbox.event");

    const meal = await createFoodMeal(db.db, creator, buildMealContent(ingredientId));

    expect(await outbox()).toEqual([
      {
        type: "meal-created-v1",
        source_version: "1",
        payload: expect.objectContaining({
          mealId: meal.id,
          forkedFrom: null,
          versionNumber: 1,
          title: "Porridge",
          ingredients: [{ ingredientId, quantity: 50, optional: false }],
          version: 1,
        }),
      },
    ]);
  });

  it("refuses an unknown ingredient and leaves nothing behind", async () => {
    await db.admin.query("TRUNCATE outbox.event");

    await expect(
      createFoodMeal(db.db, creator, buildMealContent(randomUUID())),
    ).rejects.toBeInstanceOf(MealIngredientUnusableError);

    expect(await outbox()).toEqual([]);
    expect((await db.admin.query("SELECT 1 FROM food.meal")).rowCount).toBe(0);
    expect((await db.admin.query("SELECT 1 FROM food.meal_version")).rowCount).toBe(0);
  });

  it("refuses an archived ingredient", async () => {
    const ingredientCreator = randomUUID();
    const ingredientId = await createTestIngredient(db, "Oats", ingredientCreator);
    await archiveFoodIngredient(db.db, ingredientCreator, ingredientId);

    await expect(
      createFoodMeal(db.db, creator, buildMealContent(ingredientId)),
    ).rejects.toBeInstanceOf(MealIngredientUnusableError);
  });
});
