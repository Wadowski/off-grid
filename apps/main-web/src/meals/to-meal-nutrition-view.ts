// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodReferenceData } from "../food/types.js";
import { toNutrientAmountLabel } from "./to-nutrient-amount-label.js";
import { toReferenceNames } from "./to-reference-names.js";
import type { FoodMealVersionNutrition, MealNutritionView } from "./types.js";

export const toMealNutritionView = (
  nutrition: FoodMealVersionNutrition,
  reference: FoodReferenceData,
): MealNutritionView => {
  const order = reference.nutrients.map((nutrient) => nutrient.code);
  const rows = [...nutrition.nutrients]
    .sort((first, second) => order.indexOf(first.code) - order.indexOf(second.code))
    .map((total) => {
      const known = reference.nutrients.find((nutrient) => nutrient.code === total.code);
      return {
        group: known?.group ?? "micro",
        view: {
          code: total.code,
          name: known?.name ?? total.code,
          amountLabel: toNutrientAmountLabel(total.amountPerServing, known?.unit),
          energy: known?.unit === "kcal",
          partial: total.partial,
        },
      };
    });
  return {
    macros: rows.filter((row) => row.group === "macro").map((row) => row.view),
    micros: rows.filter((row) => row.group === "micro").map((row) => row.view),
    allergens: toReferenceNames(reference.allergens, nutrition.allergenCodes),
    dietTypes: toReferenceNames(reference.dietTypes, nutrition.dietTypeCodes),
  };
};
