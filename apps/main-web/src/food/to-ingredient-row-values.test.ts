// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toIngredientRowValues } from "./to-ingredient-row-values.js";
import type { FoodIngredient } from "./types.js";

const INGREDIENT: FoodIngredient = {
  id: "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f",
  name: "Mozzarella",
  categoryCode: "dairy",
  unit: "g",
  nutrients: [
    { code: "energy", amount: 280 },
    { code: "protein", amount: 22.04 },
    { code: "fat", amount: 0 },
  ],
  allergenCodes: ["milk"],
  dietTypeCodes: [],
  translations: {},
  createdBy: "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c",
  archivedAt: null,
  createdAt: "2026-12-19T10:00:00.000Z",
  updatedAt: "2026-12-19T10:00:00.000Z",
  version: 1,
};

const CATEGORIES = [{ code: "dairy", name: "Dairy" }];
const ALLERGENS = [{ code: "milk", name: "Milk" }];

describe("toIngredientRowValues", () => {
  it("names the category and allergens and rounds amounts to one decimal", () => {
    expect(toIngredientRowValues(INGREDIENT, CATEGORIES, ALLERGENS)).toMatchObject({
      categoryName: "Dairy",
      energy: "280",
      protein: "22",
      fat: "0",
      allergenNames: ["Milk"],
    });
  });

  it("leaves a missing nutrient undefined", () => {
    expect(toIngredientRowValues(INGREDIENT, CATEGORIES, ALLERGENS).carbohydrates).toBeUndefined();
  });

  it("has no name for an unknown category and keeps the code of an unknown allergen", () => {
    expect(toIngredientRowValues(INGREDIENT, [], [])).toMatchObject({
      categoryName: undefined,
      allergenNames: ["milk"],
    });
  });

  it.each([
    ["g", "weight"],
    ["ml", "volume"],
    ["piece", "piece"],
  ] as const)("maps the stored unit %s to the %s basis", (unit, unitChoice) => {
    expect(toIngredientRowValues({ ...INGREDIENT, unit }, [], []).unitChoice).toBe(unitChoice);
  });
});
