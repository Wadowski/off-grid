// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { decodeNameCursor } from "../../domain/names/decode-name-cursor.js";
import { archiveFoodMeal } from "./archive-food-meal.js";
import { createFoodMeal } from "./create-food-meal.js";
import { publishFoodMealVersion } from "./publish-food-meal-version.js";
import { searchFoodMeals } from "./search-food-meals.js";

describe("searchFoodMeals", { timeout: 60_000 }, () => {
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

  const createMeal = (title: string, translations = {}) =>
    createFoodMeal(db.db, owner, buildMealContent(ingredientId, { title, translations }));

  const titles = async (input: Partial<Parameters<typeof searchFoodMeals>[1]> = {}) =>
    (
      await searchFoodMeals(db.db, owner, { includeArchived: false, limit: 25, ...input })
    ).records.map((meal) => meal.currentVersion.title);

  it("sorts by title and pages with a cursor", async () => {
    await createMeal("Pancakes");
    await createMeal("Apple pie");
    await createMeal("Muffins");

    const first = await searchFoodMeals(db.db, owner, { includeArchived: false, limit: 2 });
    const cursor = decodeNameCursor(first.nextCursor ?? "");
    const second = await searchFoodMeals(db.db, owner, {
      includeArchived: false,
      limit: 2,
      ...(cursor === null ? {} : { cursor }),
    });

    expect(first.records.map((meal) => meal.currentVersion.title)).toEqual([
      "Apple pie",
      "Muffins",
    ]);
    expect(second.records.map((meal) => meal.currentVersion.title)).toEqual(["Pancakes"]);
    expect(second.nextCursor).toBeNull();
  });

  it("finds a meal by part of its title, ignoring case", async () => {
    await createMeal("Blueberry porridge");
    await createMeal("Pancakes");

    expect(await titles({ q: "BERRY" })).toEqual(["Blueberry porridge"]);
  });

  it("finds a meal by a translated title", async () => {
    await createMeal("Porridge", { pl: { title: "Owsianka", description: null } });

    expect(await titles({ q: "owsian" })).toEqual(["Porridge"]);
  });

  it("matches only the current version", async () => {
    const meal = await createMeal("Porridge");
    await publishFoodMealVersion(db.db, owner, meal.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, { title: "Creamy oats" }),
    });

    expect(await titles({ q: "Porridge" })).toEqual([]);
    expect(await titles({ q: "Creamy" })).toEqual(["Creamy oats"]);
  });

  it("leaves archived meals out unless asked", async () => {
    const meal = await createMeal("Porridge");
    await archiveFoodMeal(db.db, owner, meal.id);

    expect(await titles()).toEqual([]);
    expect(await titles({ includeArchived: true })).toEqual(["Porridge"]);
  });

  it("keeps the title key equal to the normalised current title after a publish", async () => {
    const meal = await createMeal("Porridge");
    await publishFoodMealVersion(db.db, owner, meal.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, { title: "  Creamy   OATS " }),
    });

    const { rows } = await db.admin.query<{ title_key: string }>(
      "SELECT title_key FROM food.meal WHERE id = $1",
      [meal.id],
    );

    expect(rows).toEqual([{ title_key: "creamy oats" }]);
  });
});
