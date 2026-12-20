// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { parseNutrientAmount } from "../../food/parse-nutrient-amount.js";
import type { IngredientErrorTextId, IngredientFormValues } from "../../food/types.js";
import type { IngredientFormErrors } from "./types.js";

export const validateIngredientForm = (values: IngredientFormValues): IngredientFormErrors => {
  const nutrientErrors = Object.fromEntries(
    Object.entries(values.nutrients).flatMap(([code, input]): [string, IngredientErrorTextId][] =>
      parseNutrientAmount(input.amount) === "invalid"
        ? [[code, "food.ingredients.errors.nutrientInvalid"]]
        : [],
    ),
  );
  return {
    name: values.name.trim() === "" ? "food.ingredients.errors.nameRequired" : undefined,
    category: values.categoryCode === "" ? "food.ingredients.errors.categoryRequired" : undefined,
    nutrients: nutrientErrors,
  };
};
