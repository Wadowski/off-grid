// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredient, FoodReferenceData } from "../../../../food/types.js";

export type IngredientSummaryProps = {
  readonly ingredient: FoodIngredient;
  readonly reference: FoodReferenceData;
};
