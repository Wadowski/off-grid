// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { getFoodIngredient } from "../food/food-api.js";
import type { FoodIngredient } from "../food/types.js";

export const loadIngredientsById = async (
  lines: readonly { readonly ingredientId: string }[],
): Promise<ReadonlyMap<string, FoodIngredient>> => {
  const ids = [...new Set(lines.map((line) => line.ingredientId))];
  const ingredients = await Promise.all(ids.map((id) => getFoodIngredient(id)));
  return new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
};
