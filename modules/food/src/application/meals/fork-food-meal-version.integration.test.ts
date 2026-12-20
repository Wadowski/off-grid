// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { MealRecord } from "../../types.js";
import { MealVersionNotFoundError } from "../errors/meal-version-not-found-error.js";
import { archiveFoodIngredient } from "../ingredients/archive-food-ingredient.js";
import { archiveFoodMeal } from "./archive-food-meal.js";
import { createFoodMeal } from "./create-food-meal.js";
import { forkFoodMealVersion } from "./fork-food-meal-version.js";
import { getFoodMeal } from "./get-food-meal.js";
import { publishFoodMealVersion } from "./publish-food-meal-version.js";

const stepsAndImages = {
  steps: [
    {
      instruction: "Stir the oats",
      durationMinutes: 5,
      prepLeadTimeMinutes: null,
      prepLabel: null,
    },
    {
      instruction: "Prepare the marinade",
      durationMinutes: null,
      prepLeadTimeMinutes: 720,
      prepLabel: "Marinate salmon",
    },
  ],
  images: [
    { fileId: "0b6f1d1e-3b0a-4c43-9d57-6f6a8d1c1a01", caption: "Finished bowl" },
    { fileId: "7c2e5a90-52c4-4f0e-8a3b-1d9e4b7f2a02", caption: null },
  ],
};

describe("forkFoodMealVersion", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let ingredientId: string;
  let source: MealRecord;
  const owner = randomUUID();
  const forker = randomUUID();
  const ingredientCreator = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    ingredientId = await createTestIngredient(db, "Oats", ingredientCreator);
    source = await createFoodMeal(db.db, owner, buildMealContent(ingredientId));
    await db.admin.query("TRUNCATE outbox.event");
  });

  it("copies the version into a new meal owned by the forker at version 1", async () => {
    const fork = await forkFoodMealVersion(db.db, forker, source.id, 1);

    expect(fork.id).not.toBe(source.id);
    expect(fork).toMatchObject({
      createdBy: forker,
      forkedFrom: { mealId: source.id, versionNumber: 1 },
      archivedAt: null,
      version: 1,
      currentVersion: {
        versionNumber: 1,
        title: "Porridge",
        description: "Warm oats",
        servings: 2,
        ingredients: source.currentVersion.ingredients,
        translations: source.currentVersion.translations,
      },
    });
    expect(fork.currentVersion.id).not.toBe(source.currentVersion.id);
  });

  it("copies the steps and images of the source version", async () => {
    const withSteps = await createFoodMeal(
      db.db,
      owner,
      buildMealContent(ingredientId, stepsAndImages),
    );

    const fork = await forkFoodMealVersion(db.db, forker, withSteps.id, 1);

    expect(fork.currentVersion).toMatchObject(stepsAndImages);
    expect((await db.admin.query("SELECT 1 FROM food.meal_version_step")).rowCount).toBe(
      stepsAndImages.steps.length * 2,
    );
  });

  it("leaves the source meal unchanged", async () => {
    await forkFoodMealVersion(db.db, forker, source.id, 1);

    expect(await getFoodMeal(db.db, source.id)).toEqual(source);
  });

  it("forks an older version with that version's content", async () => {
    await publishFoodMealVersion(db.db, owner, source.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, { title: "Creamy porridge" }),
    });

    const fork = await forkFoodMealVersion(db.db, forker, source.id, 1);

    expect(fork.currentVersion.title).toBe("Porridge");
    expect(fork.forkedFrom).toEqual({ mealId: source.id, versionNumber: 1 });
  });

  it("lets the owner fork their own meal", async () => {
    const fork = await forkFoodMealVersion(db.db, owner, source.id, 1);

    expect(fork).toMatchObject({ createdBy: owner, forkedFrom: { mealId: source.id } });
  });

  it("forks an archived meal", async () => {
    await archiveFoodMeal(db.db, owner, source.id);

    const fork = await forkFoodMealVersion(db.db, forker, source.id, 1);

    expect(fork.archivedAt).toBeNull();
  });

  it("keeps an ingredient that was archived after the version was written", async () => {
    await archiveFoodIngredient(db.db, ingredientCreator, ingredientId);

    const fork = await forkFoodMealVersion(db.db, forker, source.id, 1);

    expect(fork.currentVersion.ingredients).toEqual(source.currentVersion.ingredients);
  });

  it("writes one meal-created-v1 event that carries the fork origin", async () => {
    const fork = await forkFoodMealVersion(db.db, forker, source.id, 1);

    const { rows } = await db.admin.query<{ type: string; payload: unknown }>(
      "SELECT type, payload FROM outbox.event",
    );
    expect(rows).toEqual([
      {
        type: "meal-created-v1",
        payload: expect.objectContaining({
          mealId: fork.id,
          versionNumber: 1,
          forkedFrom: { mealId: source.id, versionNumber: 1 },
        }),
      },
    ]);
  });

  it("refuses a version or meal that does not exist", async () => {
    await expect(forkFoodMealVersion(db.db, forker, source.id, 2)).rejects.toBeInstanceOf(
      MealVersionNotFoundError,
    );
    await expect(forkFoodMealVersion(db.db, forker, randomUUID(), 1)).rejects.toBeInstanceOf(
      MealVersionNotFoundError,
    );

    expect((await db.admin.query("SELECT 1 FROM food.meal")).rowCount).toBe(1);
  });
});
