// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EditableMeal, MealDraft } from "./types.js";

export const toMealDraft = ({ values, names }: EditableMeal): MealDraft => ({
  title: values.title,
  description: values.description,
  servings: String(values.servings),
  coverFileId: values.coverFileId,
  ingredients: values.ingredients.map((line) => ({
    ingredientId: line.ingredientId,
    quantity: String(line.displayQuantity),
    unitCode: line.displayUnitCode,
    storedUnit: line.displayUnitCode,
    optional: line.optional,
    loaded: {
      quantity: String(line.displayQuantity),
      unitCode: line.displayUnitCode,
      storedQuantity: line.storedQuantity,
    },
  })),
  steps: values.steps,
  names,
});
