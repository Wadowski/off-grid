// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createFoodTestApp } from "../../../test/create-food-test-app.js";
import { createTestIngredient } from "../../../test/create-test-ingredient.js";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";

describe("food meal plan routes", { timeout: 60_000 }, () => {
  let db: FoodTestDatabase;
  let app: FastifyInstance;
  let ingredientId: string;
  const owner = randomUUID();
  const other = randomUUID();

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

  const call = (
    method: "GET" | "POST" | "PATCH" | "DELETE",
    url: string,
    userId: string = owner,
    payload?: unknown,
  ) =>
    app.inject({
      method,
      url,
      headers: { "x-user-id": userId },
      ...(payload === undefined ? {} : { payload: payload as object }),
    });

  const mealContent = (title = "Porridge") => ({
    title,
    servings: 2,
    ingredients: [{ ingredientId, quantity: 50 }],
  });

  const createMeal = async (title?: string) =>
    (await call("POST", "/food/meals", owner, mealContent(title))).json() as {
      id: string;
    };

  const addItem = (date: string, body: Record<string, unknown>, userId: string = owner) =>
    call("POST", `/food/meal-plans/${date}/items`, userId, body);

  const rangeOf = async (from: string, to: string, userId: string = owner) =>
    (await call("GET", `/food/meal-plans?from=${from}&to=${to}`, userId)).json() as {
      plans: {
        date: string;
        items: {
          id: string;
          foodType: string;
          startTime: string;
          durationMinutes: number;
          version: number;
          versionNumber: number;
          newerVersionAvailable: boolean;
        }[];
      }[];
    };

  describe("POST /food/meal-plans/:date/items", () => {
    it("adds a meal at the food type default time and creates the plan once", async () => {
      const meal = await createMeal();

      const first = await addItem("2026-03-01", { mealId: meal.id, foodType: "breakfast" });
      const second = await addItem("2026-03-01", { mealId: meal.id, foodType: "dinner" });

      expect(first.statusCode).toBe(201);
      expect(first.json()).toMatchObject({
        date: "2026-03-01",
        foodType: "breakfast",
        startTime: "08:00",
        durationMinutes: 30,
        versionNumber: 1,
        newerVersionAvailable: false,
        title: "Porridge",
        version: 1,
      });
      expect(second.json()).toMatchObject({ startTime: "18:00", durationMinutes: 60 });
      const plans = (await rangeOf("2026-03-01", "2026-03-01")).plans;
      expect(plans).toHaveLength(1);
      expect(plans[0]?.items).toHaveLength(2);
    });

    it("refuses an archived meal with CONFLICT", async () => {
      const meal = await createMeal();
      await call("POST", `/food/meals/${meal.id}/archive`);

      const response = await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" });

      expect(response.statusCode).toBe(409);
      expect(response.json()).toMatchObject({ code: "CONFLICT" });
    });

    it("returns NOT_FOUND for an unknown meal", async () => {
      const response = await addItem("2026-03-01", { mealId: randomUUID(), foodType: "lunch" });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toMatchObject({ code: "NOT_FOUND" });
    });

    it("returns VALIDATION_FAILED for a bad date", async () => {
      const meal = await createMeal();

      const response = await addItem("2026-02-30", { mealId: meal.id, foodType: "lunch" });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ code: "VALIDATION_FAILED" });
    });
  });

  describe("GET /food/meal-plans", () => {
    it("returns plans in the range ordered by date then start time, and refuses ranges over 62 days", async () => {
      const meal = await createMeal();
      await addItem("2026-03-02", { mealId: meal.id, foodType: "dinner" });
      await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" });
      await addItem("2026-03-01", { mealId: meal.id, foodType: "breakfast" });

      const plans = (await rangeOf("2026-03-01", "2026-03-31")).plans;
      const tooLong = await call("GET", "/food/meal-plans?from=2026-01-01&to=2026-03-03");

      expect(plans.map((plan) => plan.date)).toEqual(["2026-03-01", "2026-03-02"]);
      expect(plans[0]?.items.map((item) => item.foodType)).toEqual(["breakfast", "lunch"]);
      expect(tooLong.statusCode).toBe(400);
    });

    it("keeps a pinned version and flags the newer one until the item switches to it", async () => {
      const meal = await createMeal();
      const item = (await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" })).json();
      await call("POST", `/food/meals/${meal.id}/versions`, owner, {
        ...mealContent("Creamy porridge"),
        basedOnVersion: 1,
      });

      const pinned = (await rangeOf("2026-03-01", "2026-03-01")).plans[0]?.items[0];
      const switched = await call("PATCH", `/food/meal-plans/2026-03-01/items/${item.id}`, owner, {
        version: 1,
        versionNumber: 2,
      });

      expect(pinned).toMatchObject({ versionNumber: 1, newerVersionAvailable: true });
      expect(switched.json()).toMatchObject({ versionNumber: 2, newerVersionAvailable: false });
    });

    it("hides another person's plans", async () => {
      const meal = await createMeal();
      await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" });

      expect((await rangeOf("2026-03-01", "2026-03-01", other)).plans).toEqual([]);
    });
  });

  describe("PATCH and POST move and DELETE on items", () => {
    it("updates an item and refuses a stale version", async () => {
      const meal = await createMeal();
      const item = (await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" })).json();

      const updated = await call("PATCH", `/food/meal-plans/2026-03-01/items/${item.id}`, owner, {
        version: 1,
        status: "cooked",
        servings: 3,
      });
      const stale = await call("PATCH", `/food/meal-plans/2026-03-01/items/${item.id}`, owner, {
        version: 1,
        status: "skipped",
      });

      expect(updated.json()).toMatchObject({ status: "cooked", servings: 3, version: 2 });
      expect(stale.statusCode).toBe(409);
      expect(stale.json()).toMatchObject({ code: "VERSION_CONFLICT", currentVersion: 2 });
    });

    it("moves an item to another food type and another date", async () => {
      const meal = await createMeal();
      const item = (await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" })).json();

      const moved = await call("POST", `/food/meal-plans/2026-03-01/items/${item.id}/move`, owner, {
        version: 1,
        foodType: "dinner",
        date: "2026-03-05",
      });

      expect(moved.json()).toMatchObject({ date: "2026-03-05", foodType: "dinner", version: 2 });
      expect((await rangeOf("2026-03-01", "2026-03-01")).plans[0]?.items).toEqual([]);
    });

    it("removes an item, and a second removal is NOT_FOUND", async () => {
      const meal = await createMeal();
      const item = (await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" })).json();

      const removed = await call("DELETE", `/food/meal-plans/2026-03-01/items/${item.id}`);
      const again = await call("DELETE", `/food/meal-plans/2026-03-01/items/${item.id}`);

      expect(removed.statusCode).toBe(204);
      expect(again.statusCode).toBe(404);
    });

    it("returns NOT_FOUND for another person's item", async () => {
      const meal = await createMeal();
      const item = (await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" })).json();

      const response = await call("PATCH", `/food/meal-plans/2026-03-01/items/${item.id}`, other, {
        version: 1,
        status: "cooked",
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe("PATCH /food/meal-plans/:date", () => {
    it("sets the plan notes", async () => {
      const meal = await createMeal();
      await addItem("2026-03-01", { mealId: meal.id, foodType: "lunch" });

      const response = await call("PATCH", "/food/meal-plans/2026-03-01", owner, {
        version: 1,
        notes: "Batch cook",
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ notes: "Batch cook", version: 2 });
    });
  });
});
