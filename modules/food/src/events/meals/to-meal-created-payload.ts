// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealRecord } from "../../types.js";
import { toMealVersionSnapshotPayload } from "./to-meal-version-snapshot-payload.js";

export const toMealCreatedPayload = (meal: MealRecord) => ({
  ...toMealVersionSnapshotPayload(meal),
  forkedFrom: meal.forkedFrom,
});
