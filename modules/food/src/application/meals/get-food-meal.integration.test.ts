// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { MealNotFoundError } from "../errors/meal-not-found-error.js";
import { MealVersionNotFoundError } from "../errors/meal-version-not-found-error.js";
import { createFoodMeal } from "./create-food-meal.js";
import { getFoodMeal } from "./get-food-meal.js";
import { getFoodMealVersion } from "./get-food-meal-version.js";
import { publishFoodMealVersion } from "./publish-food-meal-version.js";

describe("getFoodMeal and getFoodMealVersion", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  const owner = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  it("returns the meal with its current version", async () => {
    const ingredientId = await createTestIngredient(db);
    const created = await createFoodMeal(db.db, owner, buildMealContent(ingredientId));
    await publishFoodMealVersion(db.db, owner, created.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, { title: "Creamy porridge" }),
    });

    const meal = await getFoodMeal(db.db, created.id);

    expect(meal.currentVersion).toMatchObject({ versionNumber: 2, title: "Creamy porridge" });
    expect(meal.version).toBe(2);
  });

  it("returns any version by its number", async () => {
    const ingredientId = await createTestIngredient(db);
    const created = await createFoodMeal(db.db, owner, buildMealContent(ingredientId));
    await publishFoodMealVersion(db.db, owner, created.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, { title: "Creamy porridge" }),
    });

    const first = await getFoodMealVersion(db.db, created.id, 1);

    expect(first).toMatchObject({ mealId: created.id, versionNumber: 1, title: "Porridge" });
  });

  it("refuses a meal or a version that does not exist", async () => {
    const ingredientId = await createTestIngredient(db);
    const created = await createFoodMeal(db.db, owner, buildMealContent(ingredientId));

    await expect(getFoodMeal(db.db, randomUUID())).rejects.toBeInstanceOf(MealNotFoundError);
    await expect(getFoodMealVersion(db.db, created.id, 2)).rejects.toBeInstanceOf(
      MealVersionNotFoundError,
    );
    await expect(getFoodMealVersion(db.db, randomUUID(), 1)).rejects.toBeInstanceOf(
      MealVersionNotFoundError,
    );
  });
});
