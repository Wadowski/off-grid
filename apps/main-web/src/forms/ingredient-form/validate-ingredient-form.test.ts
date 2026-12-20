// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { IngredientFormValues } from "../../food/types.js";
import { hasFormErrors } from "./has-form-errors.js";
import { validateIngredientForm } from "./validate-ingredient-form.js";

const valid: IngredientFormValues = {
  name: "Oats",
  categoryCode: "grains",
  unitChoice: "weight",
  nutrients: { fat: { amount: "1.5", displayUnit: "g" } },
  allergenCodes: [],
  dietTypeCodes: [],
};

describe("validateIngredientForm", () => {
  it("reports no errors for a complete form", () => {
    expect(hasFormErrors(validateIngredientForm(valid))).toBe(false);
  });

  it("requires a name that is not blank", () => {
    const errors = validateIngredientForm({ ...valid, name: "   " });

    expect(errors.name).toBe("food.ingredients.errors.nameRequired");
  });

  it("requires a category", () => {
    expect(validateIngredientForm({ ...valid, categoryCode: "" }).category).toBe(
      "food.ingredients.errors.categoryRequired",
    );
  });

  it("refuses a negative nutrient and names the nutrient", () => {
    const errors = validateIngredientForm({
      ...valid,
      nutrients: { fat: { amount: "-2", displayUnit: "g" } },
    });

    expect(errors.nutrients).toEqual({ fat: "food.ingredients.errors.nutrientInvalid" });
  });
});
