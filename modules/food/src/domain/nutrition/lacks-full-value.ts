// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlannedMealNutrition } from "../../types.js";

export const lacksFullValue = (meal: PlannedMealNutrition, code: string): boolean =>
  meal.nutrition.nutrients.find((nutrient) => nutrient.code === code)?.partial ?? true;
