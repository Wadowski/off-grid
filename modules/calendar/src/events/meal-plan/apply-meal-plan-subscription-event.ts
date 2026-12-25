// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyMemberAddedV1, familyMemberRemovedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { applySourceMemberChange } from "../../application/meal-plan-events/apply-source-member-change.js";
import type { MealPlanSubscriptionEvent } from "../../types.js";
import { applyMealPlanItemEvent } from "./apply-meal-plan-item-event.js";

export const applyMealPlanSubscriptionEvent = async (
  db: ModuleDatabase,
  event: MealPlanSubscriptionEvent,
): Promise<void> => {
  if (event.type !== familyMemberAddedV1.name && event.type !== familyMemberRemovedV1.name) {
    await applyMealPlanItemEvent(db, event);
    return;
  }
  const { familyId, sourceVersion, payload } = event;
  if (familyId === null) {
    return;
  }
  await db.$transaction((tx) =>
    applySourceMemberChange(tx, {
      familyId,
      userId: payload.userId,
      sourceVersion,
      isDeparted: event.type === familyMemberRemovedV1.name,
      occurredAt: new Date(event.occurredAt),
    }),
  );
};
