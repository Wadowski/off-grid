// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webFoodClient } from "../api/web-api-client.js";
import { loadIngredientsById } from "./load-ingredients-by-id.js";
import { toEditorValues } from "./to-editor-values.js";
import type { EditableMeal } from "./types.js";

export const loadMealForEditing = async (
  mealId: string,
  currentUserId: string | undefined,
): Promise<EditableMeal> => {
  const meal = await webFoodClient.getMeal(mealId);
  const ingredientsById = await loadIngredientsById(meal.currentVersion.ingredients);
  return {
    values: toEditorValues(meal.currentVersion, ingredientsById),
    names: new Map([...ingredientsById].map(([id, ingredient]) => [id, ingredient.name])),
    baseVersion: meal.currentVersionNumber,
    owned: currentUserId !== undefined && meal.createdBy === currentUserId,
  };
};
