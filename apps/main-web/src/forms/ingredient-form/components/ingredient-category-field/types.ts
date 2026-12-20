// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredientCategory, IngredientErrorTextId } from "../../../../food/types.js";

export type IngredientCategoryFieldProps = {
  readonly categories: readonly FoodIngredientCategory[];
  readonly value: string;
  readonly error?: IngredientErrorTextId;
  readonly onChange: (code: string) => void;
  readonly onCategoryAdded: (category: FoodIngredientCategory) => void;
};
