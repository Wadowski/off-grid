// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredientCategory, IngredientFormValues } from "../../../../food/types.js";
import type { IngredientFormErrors, IngredientFormMode } from "../../types.js";

export type IngredientDetailsCardProps = {
  readonly mode: IngredientFormMode;
  readonly values: IngredientFormValues;
  readonly errors: IngredientFormErrors;
  readonly categories: readonly FoodIngredientCategory[];
  readonly onChange: (change: Partial<IngredientFormValues>) => void;
  readonly onCategoryAdded: (category: FoodIngredientCategory) => void;
};
