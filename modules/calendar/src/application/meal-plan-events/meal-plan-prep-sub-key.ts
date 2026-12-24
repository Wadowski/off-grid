// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PREP_SUB_KEY_PREFIX } from "../../constants.js";

export const mealPlanPrepSubKey = (mealVersionId: string, position: number): string =>
  `${PREP_SUB_KEY_PREFIX}${mealVersionId}:${position}`;
