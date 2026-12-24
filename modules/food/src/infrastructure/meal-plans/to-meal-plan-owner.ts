// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanOwner } from "../../types.js";

export const toMealPlanOwner = (row: {
  readonly userId: string | null;
  readonly familyId: string | null;
}): MealPlanOwner =>
  row.familyId === null
    ? { userId: row.userId as string, familyId: null }
    : { userId: null, familyId: row.familyId };
