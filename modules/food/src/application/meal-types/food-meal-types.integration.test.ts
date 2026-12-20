// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startFoodTestDatabase } from "../../../test/start-food-test-database.js";
import type { FoodTestDatabase } from "../../../test/types.js";
import { createFoodMealType } from "./create-food-meal-type.js";
import { listFoodMealTypes } from "./list-food-meal-types.js";

describe("food meal types", { timeout: 60_000 }, () => {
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

  it("lists the seeded types sorted by code, named in the requested locale", async () => {
    const types = await listFoodMealTypes(db.db, "pl");

    expect(types.map((type) => type.code)).toEqual([
      "baked_dishes",
      "desserts",
      "grilled_dishes",
      "pasta",
      "salads",
      "soups",
      "vegetarian",
    ]);
    expect(types.find((type) => type.code === "pasta")).toEqual({
      code: "pasta",
      name: "Makarony",
    });
  });

  it("falls back to the English name when a locale is missing", async () => {
    await db.admin.query(
      "DELETE FROM food.meal_type_translation WHERE meal_type_code = 'soups' AND locale = 'pl'",
    );

    const types = await listFoodMealTypes(db.db, "pl");

    expect(types.find((type) => type.code === "soups")).toEqual({ code: "soups", name: "Soups" });
  });

  it("creates a type named in both locales and lists it", async () => {
    const userId = randomUUID();

    expect(await createFoodMealType(db.db, userId, "Tapas")).toEqual({
      outcome: "created",
      value: { code: "tapas", name: "Tapas" },
    });

    const types = await listFoodMealTypes(db.db, "pl");
    expect(types.find((type) => type.code === "tapas")).toEqual({ code: "tapas", name: "Tapas" });
  });

  it("refuses a name with no letters or digits", async () => {
    expect(await createFoodMealType(db.db, randomUUID(), "!!! ---")).toEqual({
      outcome: "invalid",
    });
  });

  it("refuses a name that maps to an existing code", async () => {
    expect(await createFoodMealType(db.db, randomUUID(), "Pasta")).toEqual({
      outcome: "conflict",
    });
  });
});
