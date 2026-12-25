// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { removeFamilyMealPlanItem } from "../../application/meal-plan-events/remove-family-meal-plan-item.js";
import { removeMealPlanItemEvents } from "../../application/meal-plan-events/remove-meal-plan-item-events.js";
import type { MealPlanItemRemovalEvent } from "../../types.js";

export const applyMealPlanItemRemoval = async (
  db: ModuleDatabase,
  { userId, familyId, sourceVersion, payload }: MealPlanItemRemovalEvent,
): Promise<void> => {
  const { itemId } = payload;
  if (userId !== null) {
    await db.$transaction((tx) => removeMealPlanItemEvents(tx, { userId, itemId }));
  } else if (familyId !== null) {
    await db.$transaction((tx) =>
      removeFamilyMealPlanItem(tx, { familyId, itemId, sourceVersion }),
    );
  }
};
