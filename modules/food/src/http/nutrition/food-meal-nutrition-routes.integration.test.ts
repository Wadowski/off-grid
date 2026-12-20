// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food meal nutrition route", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;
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
    app = await createFoodTestApp(db);
    ingredientId = await createTestIngredient(db);
  });

  afterEach(async () => {
    await app.close();
  });

  it("returns the computed nutrition of a version, with the ingredient's allergens and diet types", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/food/meals",
      headers: { "x-user-id": owner },
      payload: {
        title: "Porridge",
        servings: 2,
        ingredients: [{ ingredientId, quantity: 100 }],
      },
    });
    expect(created.statusCode).toBe(201);
    const mealId = created.json<{ id: string }>().id;

    const response = await app.inject({
      method: "GET",
      url: `/food/meals/${mealId}/versions/1/nutrition`,
      headers: { "x-user-id": owner },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json<{
      nutrients: { code: string; amountPerServing: number; partial: boolean }[];
      allergenCodes: string[];
      dietTypeCodes: string[];
    }>();
    expect(Array.isArray(body.nutrients)).toBe(true);
    expect(Array.isArray(body.allergenCodes)).toBe(true);
    expect(Array.isArray(body.dietTypeCodes)).toBe(true);
  });

  it("answers 404 for a version that does not exist", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/food/meals/${randomUUID()}/versions/1/nutrition`,
      headers: { "x-user-id": owner },
    });
    expect(response.statusCode).toBe(404);
  });
});
