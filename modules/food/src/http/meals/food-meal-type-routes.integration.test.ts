// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food meal type routes on meals", { timeout: 60_000 }, () => {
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

  const createMeal = async (title: string) => {
    const response = await app.inject({
      method: "POST",
      url: "/food/meals",
      headers: { "x-user-id": owner },
      payload: { title, servings: 2, ingredients: [{ ingredientId, quantity: 50 }] },
    });
    return response.json().id as string;
  };

  const setTypes = (mealId: string, typeCodes: unknown, userId = owner) =>
    app.inject({
      method: "PUT",
      url: `/food/meals/${mealId}/types`,
      headers: { "x-user-id": userId },
      payload: { typeCodes },
    });

  it("PUT /food/meals/:id/types lets the creator set the types and returns the meal", async () => {
    const mealId = await createMeal("Carbonara");

    const response = await setTypes(mealId, ["vegetarian", "pasta"]);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: mealId, typeCodes: ["pasta", "vegetarian"] });
    expect(response.json().currentVersionNumber).toBe(1);
  });

  it("PUT /food/meals/:id/types refuses another person with 403", async () => {
    const mealId = await createMeal("Carbonara");

    const response = await setTypes(mealId, ["pasta"], randomUUID());

    expect(response.statusCode).toBe(403);
    expect(response.json().code).toBe("FORBIDDEN");
  });

  it("PUT /food/meals/:id/types gives 404 for an unknown meal", async () => {
    const response = await setTypes(randomUUID(), ["pasta"]);

    expect(response.statusCode).toBe(404);
  });

  it("PUT /food/meals/:id/types gives 400 for an unknown type", async () => {
    const mealId = await createMeal("Carbonara");

    const response = await setTypes(mealId, ["not_a_type"]);

    expect(response.statusCode).toBe(400);
    expect(response.json().code).toBe("VALIDATION_FAILED");
  });

  it("PUT /food/meals/:id/types gives 400 for a body that is not a list of codes", async () => {
    const mealId = await createMeal("Carbonara");

    const response = await setTypes(mealId, "pasta");

    expect(response.statusCode).toBe(400);
  });

  it("GET /food/meals filters by one or more type values, repeated or comma separated", async () => {
    const carbonara = await createMeal("Carbonara");
    const minestrone = await createMeal("Minestrone");
    await createMeal("Plain rice");
    await setTypes(carbonara, ["pasta"]);
    await setTypes(minestrone, ["soups"]);

    const repeated = await app.inject({
      method: "GET",
      url: "/food/meals?type=pasta&type=soups",
      headers: { "x-user-id": owner },
    });
    const commaSeparated = await app.inject({
      method: "GET",
      url: "/food/meals?type=pasta,soups",
      headers: { "x-user-id": owner },
    });

    expect(repeated.statusCode).toBe(200);
    expect(repeated.json().meals.map((meal: { id: string }) => meal.id)).toEqual([
      carbonara,
      minestrone,
    ]);
    expect(commaSeparated.json().meals).toHaveLength(2);
  });

  it("GET /food/meals refuses a type that is not a code", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/food/meals?type=Pasta%20Bake",
      headers: { "x-user-id": owner },
    });

    expect(response.statusCode).toBe(400);
  });
});
