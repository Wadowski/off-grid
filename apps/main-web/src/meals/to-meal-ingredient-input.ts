// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findDisplayUnit, toStoredQuantity } from "@offgrid/units";
import type { DisplayUnitCode } from "@offgrid/units";

export type MealIngredientLineValues = {
  readonly ingredientId: string;
  readonly displayQuantity: number;
  readonly displayUnitCode: DisplayUnitCode;
  readonly optional: boolean;
};

export type MealIngredientInput = {
  readonly ingredientId: string;
  readonly quantity: number;
  readonly optional: boolean;
};

export const toMealIngredientInput = (line: MealIngredientLineValues): MealIngredientInput => {
  const unit = findDisplayUnit(line.displayUnitCode);
  if (unit === undefined) {
    throw new RangeError(`Unknown display unit: ${line.displayUnitCode}`);
  }
  return {
    ingredientId: line.ingredientId,
    quantity: toStoredQuantity(line.displayQuantity, unit).value,
    optional: line.optional,
  };
};
