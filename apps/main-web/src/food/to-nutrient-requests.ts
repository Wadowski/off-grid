// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodNutrient, IngredientFormValues } from "./types.js";
import { parseNutrientAmount } from "./parse-nutrient-amount.js";
import { toStoredNutrientAmount } from "./to-stored-nutrient-amount.js";

export const toNutrientRequests = (
  nutrients: IngredientFormValues["nutrients"],
  referenceNutrients: readonly FoodNutrient[],
): { readonly code: string; readonly amount: number }[] =>
  referenceNutrients.flatMap((reference) => {
    const input = nutrients[reference.code];
    if (input === undefined) {
      return [];
    }
    const parsed = parseNutrientAmount(input.amount);
    if (parsed === null || parsed === "invalid") {
      return [];
    }
    return [
      {
        code: reference.code,
        amount: toStoredNutrientAmount(parsed, input.displayUnit, reference.unit),
      },
    ];
  });
