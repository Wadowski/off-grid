// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMealIngredientInput } from "./to-meal-ingredient-input.js";

const line = (displayQuantity: number, displayUnitCode: "g" | "kg" | "cup" | "piece") => ({
  ingredientId: "7f1c2d3e-0000-4000-8000-000000000001",
  displayQuantity,
  displayUnitCode,
  optional: false,
});

describe("toMealIngredientInput", () => {
  it("keeps a weight in grams as it is", () => {
    expect(toMealIngredientInput(line(80, "g")).quantity).toBe(80);
  });

  it("converts kilograms to grams for storage", () => {
    expect(toMealIngredientInput(line(1.5, "kg")).quantity).toBe(1500);
  });

  it("converts cups to millilitres for storage", () => {
    expect(toMealIngredientInput(line(1, "cup")).quantity).toBeCloseTo(236.588, 2);
  });

  it("keeps a count of pieces as it is", () => {
    expect(toMealIngredientInput(line(3, "piece")).quantity).toBe(3);
  });

  it("carries the ingredient id and the optional flag through", () => {
    const input = toMealIngredientInput({ ...line(1, "piece"), optional: true });

    expect(input).toEqual({
      ingredientId: "7f1c2d3e-0000-4000-8000-000000000001",
      quantity: 1,
      optional: true,
    });
  });
});
