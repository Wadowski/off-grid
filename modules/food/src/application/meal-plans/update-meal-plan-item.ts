// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { parseTimeOfDay } from "../../domain/meal-plans/parse-time-of-day.js";
import { publishMealPlanItemUpdated } from "../../events/meal-plans/publish-meal-plan-item-updated.js";
import { updateMealPlanItemRow } from "../../infrastructure/meal-plans/update-meal-plan-item-row.js";
import type {
  MealPlanFoodType,
  MealPlanItemRecord,
  MealPlanItemStatus,
  UpdateMealPlanItemRequest,
} from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { loadMealPlanItem } from "./load-meal-plan-item.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";
import { resolveMealVersionForPlan } from "./resolve-meal-version-for-plan.js";
import { throwItemRevisionConflict } from "./throw-item-revision-conflict.js";

export const updateMealPlanItem = (
  db: ModuleDatabase,
  actorUserId: string,
  date: string,
  itemId: string,
  request: UpdateMealPlanItemRequest,
): Promise<MealPlanItemRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const item = await loadMealPlanItem(tx, actorUserId, date, itemId);
    const pinnedVersionNumber = item.mealVersion.versionNumber;
    const switchesVersion =
      request.versionNumber !== undefined && request.versionNumber !== pinnedVersionNumber;
    const mealVersionId = switchesVersion
      ? (await resolveMealVersionForPlan(tx, item.mealVersion.mealId, request.versionNumber)).id
      : item.mealVersionId;
    const updated = await updateMealPlanItemRow(tx, item.id, request.version, {
      mealPlanId: item.mealPlanId,
      mealVersionId,
      foodType: item.foodType as MealPlanFoodType,
      startTime:
        request.startTime === undefined ? item.startTime : parseTimeOfDay(request.startTime),
      durationMinutes: request.durationMinutes ?? item.durationMinutes,
      servings: request.servings ?? item.servings,
      notes: request.notes === undefined ? item.notes : request.notes,
      status: (request.status ?? item.status) as MealPlanItemStatus,
    });
    if (updated === 0) {
      await throwItemRevisionConflict(tx, item.id);
    }
    const record = await readMealPlanItemRecord(tx, item.id);
    await publishMealPlanItemUpdated(tx, actorUserId, record);
    return record;
  });
