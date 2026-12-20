// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { UNIT_CHOICE_TO_STORED_UNIT } from "./constants.js";
import type { UnitChoice } from "./types.js";

export const unitChoiceToStoredUnit = (choice: UnitChoice) => UNIT_CHOICE_TO_STORED_UNIT[choice];
