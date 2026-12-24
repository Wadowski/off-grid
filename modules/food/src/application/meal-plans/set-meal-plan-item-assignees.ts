// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishMealPlanItemUpdated } from "../../events/meal-plans/publish-meal-plan-item-updated.js";
import { bumpMealPlanItemVersion } from "../../infrastructure/meal-plans/bump-meal-plan-item-version.js";
import { replaceMealPlanItemAssignees } from "../../infrastructure/meal-plans/replace-meal-plan-item-assignees.js";
import { toMealPlanOwner } from "../../infrastructure/meal-plans/to-meal-plan-owner.js";
import type {
  MealPlanActor,
  MealPlanItemRecord,
  SetMealPlanItemAssigneesRequest,
} from "../../types.js";
import { runAsFamilyActor } from "../run-as-family-actor.js";
import { loadMealPlanItem } from "./load-meal-plan-item.js";
import { readMealPlanItemRecord } from "./read-meal-plan-item-record.js";
import { requireEditAccess } from "./require-edit-access.js";
import { resolveAssignees } from "./resolve-assignees.js";
import { throwItemRevisionConflict } from "./throw-item-revision-conflict.js";

export const setMealPlanItemAssignees = (
  db: ModuleDatabase,
  actor: MealPlanActor,
  date: string,
  itemId: string,
  request: SetMealPlanItemAssigneesRequest,
): Promise<MealPlanItemRecord> =>
  runAsFamilyActor(db, actor, async (tx) => {
    const item = await loadMealPlanItem(tx, actor, date, itemId);
    const owner = toMealPlanOwner(item);
    await requireEditAccess(tx, actor, owner);
    const assigned = await resolveAssignees(tx, owner, request.assignees);
    const bumped = await bumpMealPlanItemVersion(tx, item.id, request.version);
    if (bumped === 0) {
      await throwItemRevisionConflict(tx, item.id);
    }
    await replaceMealPlanItemAssignees(tx, assigned.familyId, item.id, assigned.assignees);
    const record = await readMealPlanItemRecord(tx, actor, item.id);
    await publishMealPlanItemUpdated(tx, record);
    return record;
  });
