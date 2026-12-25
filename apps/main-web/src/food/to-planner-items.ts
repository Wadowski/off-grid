// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlan, PlannerItem } from "./types.js";

export const toPlannerItems = (plans: readonly FoodMealPlan[]): PlannerItem[] =>
  plans.flatMap(({ items, scope, canEdit }) => items.map((item) => ({ ...item, scope, canEdit })));
