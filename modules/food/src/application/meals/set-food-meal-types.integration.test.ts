// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMealContent } from "../../../test/build-meal-content.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import type { MealRecord } from "../../types.js";
import { MealForbiddenError } from "../errors/meal-forbidden-error.js";
import { MealNotFoundError } from "../errors/meal-not-found-error.js";
import { UnknownMealTypeError } from "../errors/unknown-meal-type-error.js";
import { archiveFoodMeal } from "./archive-food-meal.js";
import { createFoodMeal } from "./create-food-meal.js";
import { getFoodMeal } from "./get-food-meal.js";
import { setFoodMealTypes } from "./set-food-meal-types.js";

describe("setFoodMealTypes", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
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
    meal = await createFoodMeal(db.db, owner, buildMealContent(await createTestIngredient(db)));
    await db.admin.query("TRUNCATE outbox.event");
  });

  const outboxTypes = async () =>
    (await db.admin.query<{ type: string }>("SELECT type FROM outbox.event ORDER BY id")).rows.map(
      (row) => row.type,
    );

  const countVersions = async () =>
    (
      await db.admin.query<{ count: string }>(
        "SELECT count(*) AS count FROM food.meal_version WHERE meal_id = $1",
        [meal.id],
      )
    ).rows[0]?.count;

  it("assigns several types to the meal and keeps them sorted", async () => {
    const changed = await setFoodMealTypes(db.db, owner, meal.id, ["vegetarian", "pasta"]);

    expect(changed.typeCodes).toEqual(["pasta", "vegetarian"]);
    expect((await getFoodMeal(db.db, meal.id)).typeCodes).toEqual(["pasta", "vegetarian"]);
  });

  it("replaces the whole set and collapses repeated codes", async () => {
    await setFoodMealTypes(db.db, owner, meal.id, ["pasta", "vegetarian"]);

    const replaced = await setFoodMealTypes(db.db, owner, meal.id, ["soups", "soups"]);

    expect(replaced.typeCodes).toEqual(["soups"]);
  });

  it("bumps the meal row version and creates no meal version", async () => {
    const changed = await setFoodMealTypes(db.db, owner, meal.id, ["pasta"]);

    expect(changed.version).toBe(2);
    expect(changed.currentVersion.versionNumber).toBe(1);
    expect(await countVersions()).toBe("1");
  });

  it("writes one meal-types-changed-v1 event in the same transaction", async () => {
    await setFoodMealTypes(db.db, owner, meal.id, ["pasta", "soups"]);

    const events = await db.admin.query<{ source_version: string; payload: unknown }>(
      "SELECT source_version, payload FROM outbox.event",
    );
    expect(events.rows).toEqual([
      {
        source_version: "2",
        payload: { mealId: meal.id, typeCodes: ["pasta", "soups"], version: 2 },
      },
    ]);
  });

  it("publishes nothing and keeps the version when the set does not change", async () => {
    await setFoodMealTypes(db.db, owner, meal.id, ["pasta"]);
    const again = await setFoodMealTypes(db.db, owner, meal.id, ["pasta"]);

    expect(again.version).toBe(2);
    expect(await outboxTypes()).toEqual(["meal-types-changed-v1"]);
  });

  it("can classify an archived meal", async () => {
    await archiveFoodMeal(db.db, owner, meal.id);

    const classified = await setFoodMealTypes(db.db, owner, meal.id, ["desserts"]);

    expect(classified.archivedAt).not.toBeNull();
    expect(classified.typeCodes).toEqual(["desserts"]);
  });

  it("refuses another person and leaves the types as they were", async () => {
    await expect(setFoodMealTypes(db.db, randomUUID(), meal.id, ["pasta"])).rejects.toBeInstanceOf(
      MealForbiddenError,
    );

    expect((await getFoodMeal(db.db, meal.id)).typeCodes).toEqual([]);
    expect(await outboxTypes()).toEqual([]);
  });

  it("refuses a meal that does not exist", async () => {
    await expect(setFoodMealTypes(db.db, owner, randomUUID(), ["pasta"])).rejects.toBeInstanceOf(
      MealNotFoundError,
    );
  });

  it("refuses an unknown type and changes nothing", async () => {
    await expect(
      setFoodMealTypes(db.db, owner, meal.id, ["pasta", "not_a_type"]),
    ).rejects.toBeInstanceOf(UnknownMealTypeError);

    expect((await getFoodMeal(db.db, meal.id)).version).toBe(1);
    expect(await outboxTypes()).toEqual([]);
  });
});
