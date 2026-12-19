// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient } from "../../../../food/types.js";

export type IngredientRowProps = {
  readonly ingredient: FoodIngredient;
  readonly categoryName: string | undefined;
  readonly onSelect?: (ingredient: FoodIngredient) => void;
};
