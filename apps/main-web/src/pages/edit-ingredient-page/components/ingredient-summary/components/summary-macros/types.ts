// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodNutrient, IngredientRowValues } from "../../../../../../food/types.js";

export type SummaryMacrosProps = {
  readonly values: IngredientRowValues;
  readonly nutrients: readonly FoodNutrient[];
};
