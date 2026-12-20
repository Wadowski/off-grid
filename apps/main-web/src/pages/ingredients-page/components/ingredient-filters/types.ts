// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredientCategory } from "../../../../food/types.js";

export type IngredientFiltersProps = {
  readonly query: string;
  readonly categoryCode: string;
  readonly categories: readonly FoodIngredientCategory[];
  readonly onQueryChange: (query: string) => void;
  readonly onCategoryChange: (categoryCode: string) => void;
};
