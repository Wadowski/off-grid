// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  FoodAllergen,
  FoodIngredient,
  FoodIngredientCategory,
} from "../../../../food/types.js";

export type IngredientTableProps = {
  readonly ingredients: readonly FoodIngredient[];
  readonly categories: readonly FoodIngredientCategory[];
  readonly allergens: readonly FoodAllergen[];
  readonly onSelect?: (ingredient: FoodIngredient) => void;
};
