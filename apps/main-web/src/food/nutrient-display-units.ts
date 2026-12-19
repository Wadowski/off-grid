// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DisplayUnitCode } from "@offgrid/units";
import { NUTRIENT_DISPLAY_UNITS_BY_REFERENCE_UNIT } from "./constants.js";
import type { FoodNutrientUnit, NutrientDisplayUnit } from "./types.js";

export const nutrientDisplayUnitsFor = (
  referenceUnit: FoodNutrientUnit,
): readonly NutrientDisplayUnit[] => {
  const units: readonly DisplayUnitCode[] = NUTRIENT_DISPLAY_UNITS_BY_REFERENCE_UNIT[referenceUnit];
  return units.length === 0 ? [referenceUnit] : units;
};
