// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MEAL_PLAN_SLOTS } from "../../constants.js";
import type { MealPlanFoodType, MealPlanTimeSlot } from "../../types.js";

export const defaultFoodTypeSlot = (foodType: MealPlanFoodType): MealPlanTimeSlot =>
  MEAL_PLAN_SLOTS[foodType];
