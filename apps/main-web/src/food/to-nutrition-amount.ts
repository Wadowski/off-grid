// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DISPLAY_UNIT_LABELS } from "./constants.js";
import { formatNutritionNumber } from "./format-nutrition-number.js";
import type { FoodMemberNutrition, FoodNutrientUnit, NutritionAmount } from "./types.js";

export const toNutritionAmount = (
  totals: FoodMemberNutrition["totals"],
  code: string,
  unit: FoodNutrientUnit | undefined,
  divisor = 1,
): NutritionAmount => {
  const total = totals.find((candidate) => candidate.code === code);
  if (total === undefined || divisor === 0) {
    return { text: undefined, partial: false };
  }
  const value = total.amount / divisor;
  const amount = unit === "kcal" ? Math.round(value) : value;
  const label = unit === undefined ? "" : ` ${DISPLAY_UNIT_LABELS[unit]}`;
  return { text: `${formatNutritionNumber(amount)}${label}`, partial: total.partial };
};
