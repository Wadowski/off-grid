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
import { archiveFoodMeal } from "./archive-food-meal.js";
import { createFoodMeal } from "./create-food-meal.js";
import { getFoodMeal } from "./get-food-meal.js";

describe("archiveFoodMeal", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let existing: MealRecord;
  const owner = randomUUID();

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    existing = await createFoodMeal(db.db, owner, buildMealContent(await createTestIngredient(db)));
    await db.admin.query("TRUNCATE outbox.event");
  });

  const outboxTypes = async () =>
    (await db.admin.query<{ type: string }>("SELECT type FROM outbox.event ORDER BY id")).rows.map(
      (row) => row.type,
    );

  it("archives the meal, bumps the row version and keeps it readable", async () => {
    const archived = await archiveFoodMeal(db.db, owner, existing.id);

    expect(archived.archivedAt).not.toBeNull();
    expect(archived.version).toBe(2);
    expect(await getFoodMeal(db.db, existing.id)).toEqual(archived);
  });

  it("writes one meal-archived-v1 event", async () => {
    await archiveFoodMeal(db.db, owner, existing.id);

    const events = await db.admin.query<{ source_version: string; payload: unknown }>(
      "SELECT source_version, payload FROM outbox.event",
    );
    expect(events.rows).toEqual([
      {
        source_version: "2",
        payload: { mealId: existing.id, archivedAt: expect.any(String), version: 2 },
      },
    ]);
  });

  it("does nothing the second time", async () => {
    const first = await archiveFoodMeal(db.db, owner, existing.id);
    const second = await archiveFoodMeal(db.db, owner, existing.id);

    expect(second).toEqual(first);
    expect(await outboxTypes()).toEqual(["meal-archived-v1"]);
  });

  it("refuses another person", async () => {
    await expect(archiveFoodMeal(db.db, randomUUID(), existing.id)).rejects.toBeInstanceOf(
      MealForbiddenError,
    );

    expect(await outboxTypes()).toEqual([]);
    expect((await getFoodMeal(db.db, existing.id)).archivedAt).toBeNull();
  });

  it("refuses a meal that does not exist", async () => {
    await expect(archiveFoodMeal(db.db, owner, randomUUID())).rejects.toBeInstanceOf(
      MealNotFoundError,
    );
  });
});
