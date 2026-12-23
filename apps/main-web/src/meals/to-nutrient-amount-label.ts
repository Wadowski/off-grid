// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { roundForDisplay } from "@offgrid/units";
import { DISPLAY_UNIT_LABELS } from "../food/constants.js";
import type { FoodNutrientUnit } from "../food/types.js";
import { WHOLE_NUMBER_AMOUNT_THRESHOLD } from "./constants.js";

export const toNutrientAmountLabel = (amount: number, unit: FoodNutrientUnit | undefined) => {
  const rounded = roundForDisplay(amount, amount >= WHOLE_NUMBER_AMOUNT_THRESHOLD ? 0 : 2);
  return unit === undefined || unit === "kcal"
    ? String(rounded)
    : `${rounded} ${DISPLAY_UNIT_LABELS[unit]}`;
};
