// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { convertQuantity, findDisplayUnit } from "@offgrid/units";
import type { FoodNutrientUnit, NutrientDisplayUnit } from "./types.js";

export const toStoredNutrientAmount = (
  amount: number,
  displayUnit: NutrientDisplayUnit,
  referenceUnit: FoodNutrientUnit,
): number => {
  if (displayUnit === "kcal" || referenceUnit === "kcal" || displayUnit === referenceUnit) {
    return amount;
  }
  const from = findDisplayUnit(displayUnit);
  const to = findDisplayUnit(referenceUnit);
  if (from === undefined || to === undefined) {
    throw new Error("Nutrient unit has no display unit.");
  }
  const converted = convertQuantity(amount, from, to);
  if (!converted.ok) {
    throw new Error("Nutrient units do not share a kind.");
  }
  return converted.value;
};
