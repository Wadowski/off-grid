// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  mealPlanItemRemovedV1,
  mealPlanItemRemovedV2,
} from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { membershipChangeOf } from "@offgrid/family-projection";
import { applySourceMemberChange } from "../../application/meal-plan-events/apply-source-member-change.js";
import type { MealPlanSubscriptionEvent } from "../../types.js";
import { applyMealPlanItemChange } from "./apply-meal-plan-item-change.js";
import { applyMealPlanItemRemoval } from "./apply-meal-plan-item-removal.js";

export const applyMealPlanSubscriptionEvent = async (
  db: ModuleDatabase,
  event: MealPlanSubscriptionEvent,
): Promise<void> => {
  if (event.type === familyMemberAddedV1.name || event.type === familyMemberRemovedV1.name) {
    const change = { ...membershipChangeOf(event), occurredAt: new Date(event.occurredAt) };
    await db.$transaction((tx) => applySourceMemberChange(tx, change));
  } else if (
    event.type === mealPlanItemRemovedV1.name ||
    event.type === mealPlanItemRemovedV2.name
  ) {
    await applyMealPlanItemRemoval(db, event);
  } else {
    await applyMealPlanItemChange(db, event);
  }
};
