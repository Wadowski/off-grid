// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutrientTotal, PlannedMealNutrition } from "../../types.js";
import { lacksFullValue } from "./lacks-full-value.js";

export const sumMemberNutrients = (meals: readonly PlannedMealNutrition[]): NutrientTotal[] => {
  const codes = new Set(
    meals.flatMap((meal) => meal.nutrition.nutrients.map((nutrient) => nutrient.code)),
  );
  return [...codes].sort().map((code) => ({
    code,
    amount: meals.reduce(
      (total, meal) =>
        total +
        (meal.nutrition.nutrients.find((nutrient) => nutrient.code === code)?.amountPerServing ??
          0) *
          meal.servings,
      0,
    ),
    partial: meals.some((meal) => lacksFullValue(meal, code)),
  }));
};
