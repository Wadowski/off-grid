// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { defaultFoodTypeSlot } from "../../domain/meal-plans/default-food-type-slot.js";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { parseTimeOfDay } from "../../domain/meal-plans/parse-time-of-day.js";
import { publishMealPlanItemScheduled } from "../../events/meal-plans/publish-meal-plan-item-scheduled.js";
import { insertMealPlanItem } from "../../infrastructure/meal-plans/insert-meal-plan-item.js";
import type { AddMealPlanItemRequest, MealPlanItemRecord } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { findOrCreateMealPlan } from "./find-or-create-meal-plan.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";
import { resolveMealVersionForPlan } from "./resolve-meal-version-for-plan.js";

export const addMealPlanItem = (
  db: ModuleDatabase,
  actorUserId: string,
  date: string,
  request: AddMealPlanItemRequest,
): Promise<MealPlanItemRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const version = await resolveMealVersionForPlan(tx, request.mealId, request.versionNumber);
    const planId = await findOrCreateMealPlan(tx, actorUserId, parsePlanDate(date));
    const slot = defaultFoodTypeSlot(request.foodType);
    const itemId = randomUUID();
    await insertMealPlanItem(tx, {
      id: itemId,
      mealPlanId: planId,
      userId: actorUserId,
      mealVersionId: version.id,
      foodType: request.foodType,
      startTime: parseTimeOfDay(request.startTime ?? slot.startTime),
      durationMinutes: request.durationMinutes ?? slot.durationMinutes,
      servings: request.servings ?? version.servings,
      notes: request.notes ?? null,
      createdBy: actorUserId,
    });
    const record = await readMealPlanItemRecord(tx, itemId);
    await publishMealPlanItemScheduled(tx, actorUserId, record);
    return record;
  });
