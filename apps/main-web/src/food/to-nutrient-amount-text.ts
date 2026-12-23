// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatNutrientAmount } from "./format-nutrient-amount.js";
import type { FoodIngredient } from "./types.js";

export const toNutrientAmountText = (
  nutrients: FoodIngredient["nutrients"],
  code: string,
): string | undefined => {
  const nutrient = nutrients.find((entry) => entry.code === code);
  return nutrient === undefined ? undefined : formatNutrientAmount(nutrient.amount);
};
