// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanOwner } from "../../types.js";

export const toMealPlanOwner = (row: {
  readonly userId: string | null;
  readonly familyId: string | null;
}): MealPlanOwner => {
  if (row.familyId !== null) {
    return { userId: null, familyId: row.familyId };
  }
  if (row.userId === null) {
    throw new Error("A meal plan row has no owner.");
  }
  return { userId: row.userId, familyId: null };
};
