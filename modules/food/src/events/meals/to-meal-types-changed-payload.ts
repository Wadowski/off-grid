// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealRecord } from "../../types.js";

export const toMealTypesChangedPayload = (meal: MealRecord) => ({
  mealId: meal.id,
  typeCodes: meal.typeCodes,
  version: meal.version,
});
