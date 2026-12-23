// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { displayUnitsOfKind, findDisplayUnit } from "@offgrid/units";
import { DISPLAY_UNIT_LABELS } from "../food/constants.js";
import type { StoredIngredientUnit } from "./types.js";

export const toUnitOptions = (storedUnit: StoredIngredientUnit) =>
  displayUnitsOfKind(findDisplayUnit(storedUnit)!.kind).map((unit) => ({
    value: unit.code,
    label: DISPLAY_UNIT_LABELS[unit.code],
  }));
