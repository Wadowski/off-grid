// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  createFoodIngredientRequestSchema,
  foodIngredientSearchQuerySchema,
  updateFoodIngredientRequestSchema,
} from "./food-ingredient-schemas.js";

const validCreate = { name: "Oats", categoryCode: "grains", unit: "g" };

describe("createFoodIngredientRequestSchema", () => {
  it("accepts a name, category and unit alone", () => {
    expect(createFoodIngredientRequestSchema.parse(validCreate)).toEqual(validCreate);
  });

  it("trims the name", () => {
    expect(createFoodIngredientRequestSchema.parse({ ...validCreate, name: "  Oats " }).name).toBe(
      "Oats",
    );
  });

  it("keeps zero and leaves a missing nutrient out", () => {
    const parsed = createFoodIngredientRequestSchema.parse({
      ...validCreate,
      nutrients: [{ code: "fat", amount: 0 }],
    });

    expect(parsed.nutrients).toEqual([{ code: "fat", amount: 0 }]);
  });

  it.each([
    ["an unknown unit", { ...validCreate, unit: "cup" }],
    ["an empty name", { ...validCreate, name: "  " }],
    ["a negative amount", { ...validCreate, nutrients: [{ code: "fat", amount: -1 }] }],
    ["an infinite amount", { ...validCreate, nutrients: [{ code: "fat", amount: Infinity }] }],
    [
      "a repeated nutrient",
      {
        ...validCreate,
        nutrients: [
          { code: "fat", amount: 1 },
          { code: "fat", amount: 2 },
        ],
      },
    ],
    ["a repeated allergen", { ...validCreate, allergenCodes: ["gluten", "gluten"] }],
    ["a translation in another language", { ...validCreate, translations: { de: "Hafer" } }],
    ["an unknown field", { ...validCreate, extra: true }],
  ])("refuses %s", (_label, body) => {
    expect(createFoodIngredientRequestSchema.safeParse(body).success).toBe(false);
  });
});

describe("updateFoodIngredientRequestSchema", () => {
  it("needs the version", () => {
    expect(updateFoodIngredientRequestSchema.safeParse({ name: "Oats" }).success).toBe(false);
  });

  it("refuses a unit change", () => {
    expect(updateFoodIngredientRequestSchema.safeParse({ version: 1, unit: "ml" }).success).toBe(
      false,
    );
  });

  it("tells an empty set from a missing one", () => {
    const parsed = updateFoodIngredientRequestSchema.parse({ version: 2, allergenCodes: [] });

    expect(parsed.allergenCodes).toEqual([]);
    expect(parsed.dietTypeCodes).toBeUndefined();
  });
});

describe("foodIngredientSearchQuerySchema", () => {
  it("applies the defaults", () => {
    expect(foodIngredientSearchQuerySchema.parse({})).toEqual({
      includeArchived: false,
      limit: 25,
    });
  });

  it("reads the filters and the flag from the query string", () => {
    expect(
      foodIngredientSearchQuerySchema.parse({
        q: " oat ",
        category: "grains",
        allergen: "gluten",
        dietType: "vegan",
        includeArchived: "true",
        limit: "10",
      }),
    ).toEqual({
      q: "oat",
      category: "grains",
      allergen: "gluten",
      dietType: "vegan",
      includeArchived: true,
      limit: 10,
    });
  });

  it("refuses a limit above 100 and a repeated filter", () => {
    expect(foodIngredientSearchQuerySchema.safeParse({ limit: "101" }).success).toBe(false);
    expect(foodIngredientSearchQuerySchema.safeParse({ allergen: ["a", "b"] }).success).toBe(false);
  });
});
