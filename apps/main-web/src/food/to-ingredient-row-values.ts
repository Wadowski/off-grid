// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toNutrientAmountText } from "./to-nutrient-amount-text.js";
import { unitChoiceOfStoredUnit } from "./unit-choice-of-stored-unit.js";
import type { FoodIngredient, IngredientRowValues, NamedCode } from "./types.js";

export const toIngredientRowValues = (
  ingredient: FoodIngredient,
  categories: readonly NamedCode[],
  allergens: readonly NamedCode[],
): IngredientRowValues => ({
  categoryName: categories.find((category) => category.code === ingredient.categoryCode)?.name,
  unitChoice: unitChoiceOfStoredUnit(ingredient.unit),
  energy: toNutrientAmountText(ingredient.nutrients, "energy"),
  protein: toNutrientAmountText(ingredient.nutrients, "protein"),
  carbohydrates: toNutrientAmountText(ingredient.nutrients, "carbohydrates"),
  fat: toNutrientAmountText(ingredient.nutrients, "fat"),
  allergenNames: ingredient.allergenCodes.map(
    (code) => allergens.find((allergen) => allergen.code === code)?.name ?? code,
  ),
});
