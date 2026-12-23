// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatNutrientAmount } from "./format-nutrient-amount.js";
import { unitChoiceOfStoredUnit } from "./unit-choice-of-stored-unit.js";
import type { FoodIngredient, IngredientRowValues, NamedCode } from "./types.js";

export const toIngredientRowValues = (
  ingredient: FoodIngredient,
  categories: readonly NamedCode[],
  allergens: readonly NamedCode[],
): IngredientRowValues => {
  const amountOf = (code: string) => {
    const nutrient = ingredient.nutrients.find((entry) => entry.code === code);
    return nutrient === undefined ? undefined : formatNutrientAmount(nutrient.amount);
  };
  return {
    categoryName: categories.find((category) => category.code === ingredient.categoryCode)?.name,
    unitChoice: unitChoiceOfStoredUnit(ingredient.unit),
    energy: amountOf("energy"),
    protein: amountOf("protein"),
    carbohydrates: amountOf("carbohydrates"),
    fat: amountOf("fat"),
    allergenNames: ingredient.allergenCodes.map(
      (code) => allergens.find((allergen) => allergen.code === code)?.name ?? code,
    ),
  };
};
