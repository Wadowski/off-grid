// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient, FoodIngredientCategory } from "../../food/types.js";

export type IngredientListProps = {
  readonly ingredients: readonly FoodIngredient[];
  readonly categories: readonly FoodIngredientCategory[];
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly onLoadMore: () => void;
  readonly onSelect?: (ingredient: FoodIngredient) => void;
};
