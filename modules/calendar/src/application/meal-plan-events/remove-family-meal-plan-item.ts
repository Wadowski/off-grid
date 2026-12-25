// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { MEAL_PLAN_SOURCE_TYPE } from "../../domain/meal-plan-source.js";
import { findSourceAudience } from "../../infrastructure/source-audiences/find-source-audience.js";
import { writeSourceAudience } from "../../infrastructure/source-audiences/write-source-audience.js";
import type { FamilyMealPlanItemRemovalInput } from "../../types.js";
import { removeMealPlanItemEvents } from "./remove-meal-plan-item-events.js";

export const removeFamilyMealPlanItem = async (
  tx: ModuleTransaction,
  { familyId, itemId, sourceVersion }: FamilyMealPlanItemRemovalInput,
): Promise<void> => {
  await withFamilyContext(tx, familyId);
  const source = { sourceType: MEAL_PLAN_SOURCE_TYPE, sourceId: itemId };
  const audience = await findSourceAudience(tx, source);
  if (audience !== null && sourceVersion < audience.sourceVersion) {
    return;
  }
  for (const userId of audience?.userIds ?? []) {
    await removeMealPlanItemEvents(tx, { userId, itemId });
  }
  await writeSourceAudience(tx, {
    ...source,
    familyId,
    userIds: [],
    sourceVersion,
    isRemoved: true,
  });
};
