// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findDisplayUnit, roundForDisplay, toStoredQuantity } from "@offgrid/units";
import type { DisplayUnitCode } from "@offgrid/units";
import { MAX_STORED_INGREDIENT_QUANTITY, STORED_QUANTITY_DECIMALS } from "./constants.js";

export const toStoredIngredientQuantity = (
  quantity: number,
  unitCode: DisplayUnitCode,
): number | undefined => {
  const unit = findDisplayUnit(unitCode);
  if (unit === undefined) {
    return undefined;
  }
  const stored = roundForDisplay(toStoredQuantity(quantity, unit).value, STORED_QUANTITY_DECIMALS);
  return stored > 0 && stored <= MAX_STORED_INGREDIENT_QUANTITY ? stored : undefined;
};
