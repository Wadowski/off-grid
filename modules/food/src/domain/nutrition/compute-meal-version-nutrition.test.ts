// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import {
  computeMealVersionNutrition,
  type NutritionIngredientLine,
} from "./compute-meal-version-nutrition.js";

const oats: NutritionIngredientLine = {
  quantity: 80,
  unit: "g",
  nutrients: [{ code: "energy", amount: 350 }],
  allergenCodes: ["gluten"],
  dietTypeCodes: ["vegan", "vegetarian"],
};

const milk: NutritionIngredientLine = {
  quantity: 200,
  unit: "ml",
  nutrients: [{ code: "energy", amount: 64 }],
  allergenCodes: ["milk"],
  dietTypeCodes: ["vegetarian"],
};

const findNutrient = (
  result: ReturnType<typeof computeMealVersionNutrition>,
  code: string,
): (typeof result.nutrients)[number] | undefined =>
  result.nutrients.find((nutrient) => nutrient.code === code);

describe("computeMealVersionNutrition", () => {
  it("scales per-100 values by the line quantity and divides by servings", () => {
    const result = computeMealVersionNutrition(2, [oats]);
    expect(findNutrient(result, "energy")).toEqual({
      code: "energy",
      amountPerServing: 140,
      partial: false,
    });
  });

  it("scales per-piece values by the piece count", () => {
    const egg = {
      ...oats,
      quantity: 3,
      unit: "piece" as const,
      nutrients: [{ code: "energy", amount: 70 }],
    };
    expect(findNutrient(computeMealVersionNutrition(1, [egg]), "energy")?.amountPerServing).toBe(
      210,
    );
  });

  it("marks a total partial when an ingredient has no value for it", () => {
    const honey = { ...milk, nutrients: [] };
    const result = computeMealVersionNutrition(1, [oats, honey]);
    expect(findNutrient(result, "energy")).toEqual({
      code: "energy",
      amountPerServing: 280,
      partial: true,
    });
  });

  it("returns the union of allergens, sorted and without duplicates", () => {
    const result = computeMealVersionNutrition(1, [oats, milk, { ...oats, quantity: 10 }]);
    expect(result.allergenCodes).toEqual(["gluten", "milk"]);
  });

  it("keeps only diet types that every ingredient has", () => {
    expect(computeMealVersionNutrition(1, [oats, milk]).dietTypeCodes).toEqual(["vegetarian"]);
    expect(computeMealVersionNutrition(1, [oats]).dietTypeCodes).toEqual(["vegan", "vegetarian"]);
  });

  it("returns no diet types and no nutrients for an empty meal", () => {
    expect(computeMealVersionNutrition(1, [])).toEqual({
      nutrients: [],
      allergenCodes: [],
      dietTypeCodes: [],
    });
  });
});
