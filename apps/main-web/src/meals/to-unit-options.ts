// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { displayUnitsOfKind } from "@offgrid/units";
import { DISPLAY_UNIT_LABELS } from "../food/constants.js";
import { UNIT_KIND_BY_STORED_UNIT, UNSTORABLE_UNIT_CODES } from "./constants.js";
import type { StoredIngredientUnit } from "./types.js";

export const toUnitOptions = (storedUnit: StoredIngredientUnit) =>
  displayUnitsOfKind(UNIT_KIND_BY_STORED_UNIT[storedUnit])
    .filter((unit) => !UNSTORABLE_UNIT_CODES.includes(unit.code))
    .map((unit) => ({ value: unit.code, label: DISPLAY_UNIT_LABELS[unit.code] }));
