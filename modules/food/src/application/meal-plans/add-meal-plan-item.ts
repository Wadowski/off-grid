// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { defaultFoodTypeSlot } from "../../domain/meal-plans/default-food-type-slot.js";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { parseTimeOfDay } from "../../domain/meal-plans/parse-time-of-day.js";
import { publishMealPlanItemCreated } from "../../events/meal-plans/publish-meal-plan-item-created.js";
import { insertMealPlanItem } from "../../infrastructure/meal-plans/insert-meal-plan-item.js";
import { replaceMealPlanItemAssignees } from "../../infrastructure/meal-plans/replace-meal-plan-item-assignees.js";
import type { AddMealPlanItemRequest, MealPlanActor, MealPlanItemRecord } from "../../types.js";
import { runAsFamilyActor } from "../run-as-family-actor.js";
import { findOrCreateMealPlan } from "./find-or-create-meal-plan.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";
import { requireEditAccess } from "./require-edit-access.js";
import { resolveAssignees } from "./resolve-assignees.js";
import { resolveMealPlanOwner } from "./resolve-meal-plan-owner.js";
import { resolveMealVersionForPlan } from "./resolve-meal-version-for-plan.js";

export const addMealPlanItem = (
  db: ModuleDatabase,
  actor: MealPlanActor,
  date: string,
  request: AddMealPlanItemRequest,
): Promise<MealPlanItemRecord> =>
  runAsFamilyActor(db, actor, async (tx) => {
    const owner = resolveMealPlanOwner(actor, request.scope ?? "personal");
    await requireEditAccess(tx, actor, owner);
    const assigned =
      request.assignees === undefined
        ? undefined
        : await resolveAssignees(tx, owner, request.assignees);
    const version = await resolveMealVersionForPlan(tx, request.mealId, request.versionNumber);
    const planId = await findOrCreateMealPlan(tx, owner, parsePlanDate(date));
    const slot = defaultFoodTypeSlot(request.foodType);
    const itemId = randomUUID();
    await insertMealPlanItem(tx, {
      id: itemId,
      mealPlanId: planId,
      owner,
      mealVersionId: version.id,
      foodType: request.foodType,
      startTime: parseTimeOfDay(request.startTime ?? slot.startTime),
      durationMinutes: request.durationMinutes ?? slot.durationMinutes,
      servings: request.servings ?? version.servings,
      notes: request.notes ?? null,
      createdBy: actor.userId,
    });
    if (assigned !== undefined) {
      await replaceMealPlanItemAssignees(tx, assigned.familyId, itemId, assigned.assignees);
    }
    const record = await readMealPlanItemRecord(tx, actor, itemId);
    await publishMealPlanItemCreated(tx, record);
    return record;
  });
