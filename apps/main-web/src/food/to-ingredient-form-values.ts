// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { unitChoiceOfStoredUnit } from "./unit-choice-of-stored-unit.js";
import type { FoodIngredient, FoodNutrient, IngredientFormValues } from "./types.js";

export const toIngredientFormValues = (
  ingredient: FoodIngredient,
  referenceNutrients: readonly FoodNutrient[],
): IngredientFormValues => ({
  name: ingredient.name,
  categoryCode: ingredient.categoryCode,
  unitChoice: unitChoiceOfStoredUnit(ingredient.unit),
  nutrients: Object.fromEntries(
    ingredient.nutrients.flatMap((stored) => {
      const reference = referenceNutrients.find((nutrient) => nutrient.code === stored.code);
      if (reference === undefined) {
        return [];
      }
      return [
        [
          stored.code,
          {
            amount: String(stored.amount),
            displayUnit: reference.unit,
          },
        ],
      ];
    }),
  ),
  allergenCodes: ingredient.allergenCodes,
  dietTypeCodes: ingredient.dietTypeCodes,
});
