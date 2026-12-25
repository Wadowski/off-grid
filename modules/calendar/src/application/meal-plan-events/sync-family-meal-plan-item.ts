// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { findDepartedMembers } from "../../infrastructure/source-audiences/find-departed-members.js";
import { findSourceAudience } from "../../infrastructure/source-audiences/find-source-audience.js";
import { writeSourceAudience } from "../../infrastructure/source-audiences/write-source-audience.js";
import type { FamilyMealPlanItemEventInput } from "../../types.js";
import { removeMealPlanItemEvents } from "./remove-meal-plan-item-events.js";
import { syncMealPlanItemEvent } from "./sync-meal-plan-item-event.js";

export const syncFamilyMealPlanItem = async (
  tx: ModuleTransaction,
  { familyId, assigneeUserIds, ...item }: FamilyMealPlanItemEventInput,
): Promise<void> => {
  await withFamilyContext(tx, familyId);
  const source = { sourceType: MEAL_PLAN_SOURCE_TYPE, sourceId: item.itemId };
  const audience = await findSourceAudience(tx, source);
  if (audience !== null && (audience.isRemoved || audience.sourceVersion >= item.sourceVersion)) {
    return;
  }
  const departed = await findDepartedMembers(tx, familyId);
  const userIds = assigneeUserIds.filter((userId) => !departed.includes(userId)).sort();
  const unassigned = (audience?.userIds ?? []).filter((userId) => !userIds.includes(userId));
  for (const userId of unassigned) {
    await removeMealPlanItemEvents(tx, { userId, itemId: item.itemId });
  }
  for (const userId of userIds) {
    await syncMealPlanItemEvent(tx, { ...item, userId });
  }
  await writeSourceAudience(tx, {
    ...source,
    familyId,
    userIds,
    sourceVersion: item.sourceVersion,
    isRemoved: false,
  });
};
