// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toStoredUnitCode } from "./to-stored-unit-code.js";
import type { EditableMeal, MealDraft } from "./types.js";

export const toMealDraft = ({ values, names }: EditableMeal): MealDraft => ({
  title: values.title,
  description: values.description,
  servings: String(values.servings),
  ingredients: values.ingredients.map((line) => ({
    ingredientId: line.ingredientId,
    quantity: String(line.displayQuantity),
    unitCode: line.displayUnitCode,
    storedUnit: toStoredUnitCode(line.displayUnitCode),
    optional: line.optional,
  })),
  steps: values.steps,
  names,
});
