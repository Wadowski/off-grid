// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { createFoodMeal } from "./create-food-meal.js";
import { searchFoodMeals } from "./search-food-meals.js";
import { setFoodMealTypes } from "./set-food-meal-types.js";

describe("searchFoodMeals by meal type", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let ingredientId: string;
  const owner = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    ingredientId = await createTestIngredient(db);
  });

  const createMealWithTypes = async (title: string, typeCodes: string[]) => {
    const meal = await createFoodMeal(
      db.db,
      owner,
      buildMealContent(ingredientId, { title, translations: {} }),
    );
    await setFoodMealTypes(db.db, owner, meal.id, typeCodes);
  };

  const titles = async (input: Partial<Parameters<typeof searchFoodMeals>[1]> = {}) =>
    (
      await searchFoodMeals(db.db, owner, { includeArchived: false, limit: 25, ...input })
    ).records.map((meal) => meal.currentVersion.title);

  it("returns only the meals with the type", async () => {
    await createMealWithTypes("Carbonara", ["pasta"]);
    await createMealWithTypes("Minestrone", ["soups"]);
    await createMealWithTypes("Plain rice", []);

    expect(await titles({ typeCodes: ["pasta"] })).toEqual(["Carbonara"]);
  });

  it("matches a meal that has any of the given types, without duplicate rows", async () => {
    await createMealWithTypes("Carbonara", ["pasta", "vegetarian"]);
    await createMealWithTypes("Minestrone", ["soups", "vegetarian"]);
    await createMealWithTypes("Plain rice", ["salads"]);

    expect(await titles({ typeCodes: ["pasta", "vegetarian"] })).toEqual([
      "Carbonara",
      "Minestrone",
    ]);
  });

  it("combines the type filter with the title search", async () => {
    await createMealWithTypes("Carbonara", ["pasta"]);
    await createMealWithTypes("Tomato pasta", ["pasta"]);
    await createMealWithTypes("Minestrone", ["soups"]);

    expect(await titles({ q: "tomato", typeCodes: ["pasta"] })).toEqual(["Tomato pasta"]);
  });

  it("pages through the filtered meals", async () => {
    await createMealWithTypes("Apple pie", ["desserts"]);
    await createMealWithTypes("Muffins", ["desserts"]);
    await createMealWithTypes("Pancakes", ["desserts"]);

    const first = await searchFoodMeals(db.db, owner, {
      includeArchived: false,
      limit: 2,
      typeCodes: ["desserts"],
    });

    expect(first.records.map((meal) => meal.currentVersion.title)).toEqual([
      "Apple pie",
      "Muffins",
    ]);
    expect(first.nextCursor).not.toBeNull();
  });

  it("returns every meal when no type is given", async () => {
    await createMealWithTypes("Carbonara", ["pasta"]);
    await createMealWithTypes("Plain rice", []);

    expect(await titles({ typeCodes: [] })).toEqual(["Carbonara", "Plain rice"]);
  });
});
