// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { MealSearchInput, MealVersionContent } from "../../types.js";
import { decodeNameCursor } from "../../domain/names/decode-name-cursor.js";
import { createFoodIngredient } from "../ingredients/create-food-ingredient.js";
import { createFoodMeal } from "./create-food-meal.js";
import { searchFoodMeals } from "./search-food-meals.js";

describe("searchFoodMeals filters", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let tofuId: string;
  let breadId: string;
  const owner = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  const createIngredient = async (name: string, allergenCodes: string[], dietTypeCodes: string[]) =>
    (
      await createFoodIngredient(db.db, owner, {
        name,
        categoryCode: "grains",
        unit: "g",
        nutrients: [{ code: "energy", amount: 100 }],
        allergenCodes,
        dietTypeCodes,
        translations: {},
      })
    ).id;

  beforeEach(async () => {
    await db.reset();
    tofuId = await createIngredient("Tofu", ["soy"], ["vegan", "vegetarian"]);
    breadId = await createIngredient("Bread", ["gluten"], ["vegetarian"]);
  });

  const line = (ingredientId: string, optional = false) => ({
    ingredientId,
    quantity: 100,
    note: null,
    optional,
  });

  const createMeal = (title: string, overrides: Partial<MealVersionContent>) =>
    createFoodMeal(
      db.db,
      owner,
      buildMealContent(tofuId, { title, translations: {}, ...overrides }),
    );

  const search = (input: Partial<MealSearchInput> = {}) =>
    searchFoodMeals(db.db, owner, { includeArchived: false, limit: 25, ...input });

  const titles = async (input: Partial<MealSearchInput> = {}) =>
    (await search(input)).records.map((meal) => meal.currentVersion.title);

  it("keeps only meals where every ingredient line has every selected diet type", async () => {
    await createMeal("Tofu bowl", { ingredients: [line(tofuId)] });
    await createMeal("Tofu sandwich", { ingredients: [line(tofuId), line(breadId)] });

    expect(await titles({ dietTypeCodes: ["vegan"] })).toEqual(["Tofu bowl"]);
    expect(await titles({ dietTypeCodes: ["vegetarian"] })).toEqual(["Tofu bowl", "Tofu sandwich"]);
    expect(await titles({ dietTypeCodes: ["vegetarian", "vegan"] })).toEqual(["Tofu bowl"]);
  });

  it("leaves out a meal with an excluded allergen, optional lines included", async () => {
    await createMeal("Tofu bowl", { ingredients: [line(tofuId)] });
    await createMeal("Tofu with croutons", { ingredients: [line(tofuId), line(breadId, true)] });

    expect(await titles({ excludedAllergenCodes: ["gluten"] })).toEqual(["Tofu bowl"]);
    expect(await titles({ excludedAllergenCodes: ["gluten", "soy"] })).toEqual([]);
  });

  it("keeps meals prepared within the limit and hides those without a prep time", async () => {
    await createMeal("Quick", { prepMinutes: 15 });
    await createMeal("Slow", { prepMinutes: 90 });
    await createMeal("Unknown", { prepMinutes: null });

    expect(await titles({ maxPrepMinutes: 15 })).toEqual(["Quick"]);
  });

  it("combines every filter", async () => {
    await createMeal("Quick tofu", { prepMinutes: 10, ingredients: [line(tofuId)] });
    await createMeal("Quick toast", { prepMinutes: 10, ingredients: [line(breadId)] });
    await createMeal("Slow tofu", { prepMinutes: 90, ingredients: [line(tofuId)] });

    expect(
      await titles({
        q: "quick",
        dietTypeCodes: ["vegetarian"],
        excludedAllergenCodes: ["gluten"],
        maxPrepMinutes: 30,
      }),
    ).toEqual(["Quick tofu"]);
  });

  it("pages through the filtered meals", async () => {
    await createMeal("Apple", { prepMinutes: 5 });
    await createMeal("Beans", { prepMinutes: 90 });
    await createMeal("Carrot", { prepMinutes: 5 });
    await createMeal("Dal", { prepMinutes: 5 });

    const first = await search({ limit: 2, maxPrepMinutes: 30 });
    const cursor = decodeNameCursor(first.nextCursor ?? "");

    expect(await titles({ limit: 2, maxPrepMinutes: 30, cursor: cursor ?? undefined })).toEqual([
      "Dal",
    ]);
  });

  it("returns the nutrition per serving, computing it when it is not cached", async () => {
    await createMeal("Tofu bowl", { servings: 2, ingredients: [line(tofuId)] });
    await db.admin.query("DELETE FROM food.meal_version_nutrition");

    const [meal] = (await search()).records;
    const { rowCount } = await db.admin.query("SELECT 1 FROM food.meal_version_nutrition");

    expect(meal?.nutrition.nutrients).toEqual([
      { code: "energy", amountPerServing: 50, partial: false },
    ]);
    expect(rowCount).toBe(1);
  });
});
