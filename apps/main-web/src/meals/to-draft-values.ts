// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDraft, MealEditorValues } from "./types.js";

export const toDraftValues = (draft: MealDraft): MealEditorValues => ({
  title: draft.title,
  description: draft.description,
  servings: Number(draft.servings),
  ingredients: draft.ingredients.map((line) => ({
    ingredientId: line.ingredientId,
    displayQuantity: Number(line.quantity),
    displayUnitCode: line.unitCode,
    optional: line.optional,
  })),
  steps: draft.steps.filter((step) => step.instruction.trim() !== ""),
});
