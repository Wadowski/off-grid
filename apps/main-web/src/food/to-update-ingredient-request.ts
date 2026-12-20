// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { UpdateFoodIngredientRequest } from "@offgrid/contracts";
import { toNutrientRequests } from "./to-nutrient-requests.js";
import type { FoodIngredient, FoodNutrient, IngredientFormValues } from "./types.js";

export const toUpdateIngredientRequest = (
  values: IngredientFormValues,
  ingredient: FoodIngredient,
  referenceNutrients: readonly FoodNutrient[],
): UpdateFoodIngredientRequest => ({
  version: ingredient.version,
  name: values.name.trim(),
  categoryCode: values.categoryCode,
  nutrients: toNutrientRequests(values.nutrients, referenceNutrients),
  allergenCodes: [...values.allergenCodes],
  dietTypeCodes: [...values.dietTypeCodes],
});
