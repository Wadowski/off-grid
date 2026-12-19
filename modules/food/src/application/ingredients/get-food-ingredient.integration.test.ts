// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { IngredientNotFoundError } from "../errors/ingredient-not-found-error.js";
import { createFoodIngredient } from "./create-food-ingredient.js";
import { getFoodIngredient } from "./get-food-ingredient.js";

describe("getFoodIngredient", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;

  beforeAll(async () => {
    db = await startFoodTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  it("returns an ingredient that another person created", async () => {
    const created = await createFoodIngredient(db.db, randomUUID(), {
      name: "Oats",
      categoryCode: "grains",
      unit: "g",
      nutrients: [],
      allergenCodes: [],
      dietTypeCodes: [],
      translations: {},
    });

    expect(await getFoodIngredient(db.db, created.id)).toEqual(created);
  });

  it("refuses an id that does not exist", async () => {
    await expect(getFoodIngredient(db.db, randomUUID())).rejects.toBeInstanceOf(
      IngredientNotFoundError,
    );
  });
});
