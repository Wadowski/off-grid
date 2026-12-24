// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanItemRecord } from "../../types.js";
import { toMealPlanItemPayload } from "./to-meal-plan-item-payload.js";

export const toMealPlanItemPayloadV2 = (item: MealPlanItemRecord) => ({
  ...toMealPlanItemPayload(item),
  prepSteps: [...item.prepSteps],
});
