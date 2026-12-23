// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DraftIngredientLine, MealIngredientLineValues } from "./types.js";

export const toDraftLineValues = (line: DraftIngredientLine): MealIngredientLineValues => {
  const unedited =
    line.loaded?.quantity === line.quantity && line.loaded.unitCode === line.unitCode;
  return {
    ingredientId: line.ingredientId,
    displayQuantity: Number(line.quantity),
    displayUnitCode: line.unitCode,
    optional: line.optional,
    ...(unedited ? { storedQuantity: line.loaded?.storedQuantity } : {}),
  };
};
