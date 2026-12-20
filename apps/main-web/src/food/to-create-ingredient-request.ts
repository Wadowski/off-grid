// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateFoodIngredientRequest } from "@offgrid/contracts";
import { unitChoiceToStoredUnit } from "./unit-choice-to-stored-unit.js";
import { toNutrientRequests } from "./to-nutrient-requests.js";
import type { FoodNutrient, IngredientFormValues } from "./types.js";

export const toCreateIngredientRequest = (
  values: IngredientFormValues,
  referenceNutrients: readonly FoodNutrient[],
): CreateFoodIngredientRequest => ({
  name: values.name.trim(),
  categoryCode: values.categoryCode,
  unit: unitChoiceToStoredUnit(values.unitChoice),
  nutrients: toNutrientRequests(values.nutrients, referenceNutrients),
  allergenCodes: [...values.allergenCodes],
  dietTypeCodes: [...values.dietTypeCodes],
});
