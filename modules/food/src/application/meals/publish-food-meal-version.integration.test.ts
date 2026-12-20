// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { MealRecord } from "../../types.js";
import { MealArchivedError } from "../errors/meal-archived-error.js";
import { MealForbiddenError } from "../errors/meal-forbidden-error.js";
import { MealIngredientUnusableError } from "../errors/meal-ingredient-unusable-error.js";
import { MealNotFoundError } from "../errors/meal-not-found-error.js";
import { MealVersionConflictError } from "../errors/meal-version-conflict-error.js";
import { archiveFoodMeal } from "./archive-food-meal.js";
import { createFoodMeal } from "./create-food-meal.js";
import { getFoodMeal } from "./get-food-meal.js";
import { getFoodMealVersion } from "./get-food-meal-version.js";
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

describe("publishFoodMealVersion", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let ingredientId: string;
  let meal: MealRecord;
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
    meal = await createFoodMeal(db.db, owner, buildMealContent(ingredientId));
    await db.admin.query("TRUNCATE outbox.event");
  });

  const outbox = async () =>
    (
      await db.admin.query<{ type: string; source_version: string; payload: unknown }>(
        "SELECT type, source_version, payload FROM outbox.event ORDER BY id",
      )
    ).rows;

  const publish = (basedOnVersion: number, title = "Creamy porridge", actor = owner) =>
    publishFoodMealVersion(db.db, actor, meal.id, {
      basedOnVersion,
      content: buildMealContent(ingredientId, { title, translations: {} }),
    });

  it("gives the next number, makes it current and keeps only what was sent", async () => {
    const version = await publish(1);

    expect(version).toMatchObject({
      mealId: meal.id,
      versionNumber: 2,
      title: "Creamy porridge",
      translations: {},
    });
    const current = await getFoodMeal(db.db, meal.id);
    expect(current.currentVersion.versionNumber).toBe(2);
    expect(current.version).toBe(2);
  });

  it("leaves older versions unchanged", async () => {
    const before = await getFoodMealVersion(db.db, meal.id, 1);
    const rowsBefore = await db.admin.query("SELECT * FROM food.meal_version WHERE id = $1", [
      before.id,
    ]);

    await publish(1);
    await publish(2, "Thick porridge");

    expect(await getFoodMealVersion(db.db, meal.id, 1)).toEqual(before);
    expect(
      (await db.admin.query("SELECT * FROM food.meal_version WHERE id = $1", [before.id])).rows,
    ).toEqual(rowsBefore.rows);
  });

  it("keeps the steps and images of an older version after a new version is published", async () => {
    const withSteps = await createFoodMeal(
      db.db,
      owner,
      buildMealContent(ingredientId, stepsAndImages),
    );

    const published = await publishFoodMealVersion(db.db, owner, withSteps.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, { title: "Creamy porridge" }),
    });

    expect(published).toMatchObject({ steps: [], images: [] });
    expect(await getFoodMealVersion(db.db, withSteps.id, 1)).toMatchObject(stepsAndImages);
  });

  it("stores the steps and images sent with the new version", async () => {
    const published = await publishFoodMealVersion(db.db, owner, meal.id, {
      basedOnVersion: 1,
      content: buildMealContent(ingredientId, stepsAndImages),
    });

    expect(published).toMatchObject(stepsAndImages);
  });

  it("writes one meal-version-published-v1 event with the new row version", async () => {
    await publish(1);

    expect(await outbox()).toEqual([
      {
        type: "meal-version-published-v1",
        source_version: "2",
        payload: expect.objectContaining({
          mealId: meal.id,
          versionNumber: 2,
          title: "Creamy porridge",
          version: 2,
        }),
      },
    ]);
  });

  it("keeps the title key equal to the normalised new title", async () => {
    await publish(1, "Creamy Porridge");

    const { rows } = await db.admin.query("SELECT title_key FROM food.meal WHERE id = $1", [
      meal.id,
    ]);

    expect(rows).toEqual([{ title_key: "creamy porridge" }]);
  });

  it("refuses another person", async () => {
    await expect(publish(1, "Mine", randomUUID())).rejects.toBeInstanceOf(MealForbiddenError);

    expect(await outbox()).toEqual([]);
  });

  it("refuses a meal that does not exist", async () => {
    await expect(
      publishFoodMealVersion(db.db, owner, randomUUID(), {
        basedOnVersion: 1,
        content: buildMealContent(ingredientId),
      }),
    ).rejects.toBeInstanceOf(MealNotFoundError);
  });

  it("refuses a stale base version and reports the current one", async () => {
    await publish(1);

    const error = await publish(1, "Thick porridge").catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(MealVersionConflictError);
    expect((error as MealVersionConflictError).currentVersion).toBe(2);
    expect((await getFoodMeal(db.db, meal.id)).currentVersion.versionNumber).toBe(2);
  });

  it("refuses an archived meal", async () => {
    await archiveFoodMeal(db.db, owner, meal.id);

    await expect(publish(1)).rejects.toBeInstanceOf(MealArchivedError);
  });

  it("refuses an unknown or archived ingredient and writes no version", async () => {
    await expect(
      publishFoodMealVersion(db.db, owner, meal.id, {
        basedOnVersion: 1,
        content: buildMealContent(randomUUID()),
      }),
    ).rejects.toBeInstanceOf(MealIngredientUnusableError);

    expect((await db.admin.query("SELECT 1 FROM food.meal_version")).rowCount).toBe(1);
    expect(await outbox()).toEqual([]);
  });

  it("lets only one of two publishes based on the same version win", async () => {
    const results = await Promise.allSettled([publish(1, "First"), publish(1, "Second")]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    expect((await db.admin.query("SELECT 1 FROM food.meal_version")).rowCount).toBe(2);
  });
});
