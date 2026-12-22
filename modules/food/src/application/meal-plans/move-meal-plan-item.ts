// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { parseTimeOfDay } from "../../domain/meal-plans/parse-time-of-day.js";
import { publishMealPlanItemUpdated } from "../../events/meal-plans/publish-meal-plan-item-updated.js";
import { updateMealPlanItemRow } from "../../infrastructure/meal-plans/update-meal-plan-item-row.js";
import type {
  MealPlanFoodType,
  MealPlanItemRecord,
  MealPlanItemStatus,
  MoveMealPlanItemRequest,
} from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { findOrCreateMealPlan } from "./find-or-create-meal-plan.js";
import { loadMealPlanItem } from "./load-meal-plan-item.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";
import { throwItemRevisionConflict } from "./throw-item-revision-conflict.js";

export const moveMealPlanItem = (
  db: ModuleDatabase,
  actorUserId: string,
  date: string,
  itemId: string,
  request: MoveMealPlanItemRequest,
): Promise<MealPlanItemRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const item = await loadMealPlanItem(tx, actorUserId, date, itemId);
    const changesDate = request.date !== undefined && request.date !== date;
    const mealPlanId = changesDate
      ? await findOrCreateMealPlan(tx, actorUserId, parsePlanDate(request.date ?? date))
      : item.mealPlanId;
    const updated = await updateMealPlanItemRow(tx, item.id, request.version, {
      mealPlanId,
      mealVersionId: item.mealVersionId,
      foodType: (request.foodType ?? item.foodType) as MealPlanFoodType,
      startTime:
        request.startTime === undefined ? item.startTime : parseTimeOfDay(request.startTime),
      durationMinutes: item.durationMinutes,
      servings: item.servings,
      notes: item.notes,
      status: item.status as MealPlanItemStatus,
    });
    if (updated === 0) {
      await throwItemRevisionConflict(tx, item.id);
    }
    const record = await readMealPlanItemRecord(tx, item.id);
    await publishMealPlanItemUpdated(tx, actorUserId, record);
    return record;
  });
