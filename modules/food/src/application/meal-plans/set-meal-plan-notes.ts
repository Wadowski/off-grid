// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { findMealPlanByDate } from "../../infrastructure/meal-plans/find-meal-plan-by-date.js";
import { updateMealPlanNotesRow } from "../../infrastructure/meal-plans/update-meal-plan-notes-row.js";
import { toMealPlanRecord } from "../../infrastructure/meal-plans/to-meal-plan-record.js";
import type { MealPlanRecord, SetMealPlanNotesRequest } from "../../types.js";
import { MealPlanNotFoundError } from "../errors/meal-plan-not-found-error.js";
import { MealPlanRevisionConflictError } from "../errors/meal-plan-revision-conflict-error.js";
import { runAsActor } from "../run-as-actor.js";

export const setMealPlanNotes = (
  db: ModuleDatabase,
  actorUserId: string,
  date: string,
  request: SetMealPlanNotesRequest,
): Promise<MealPlanRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const plan = await findMealPlanByDate(tx, actorUserId, parsePlanDate(date));
    if (plan === null) {
      throw new MealPlanNotFoundError();
    }
    const updated = await updateMealPlanNotesRow(tx, plan.id, request.version, request.notes);
    if (updated === 0) {
      throw new MealPlanRevisionConflictError(plan.version);
    }
    const refreshed = await findMealPlanByDate(tx, actorUserId, parsePlanDate(date));
    if (refreshed === null) {
      throw new MealPlanNotFoundError();
    }
    return toMealPlanRecord(refreshed);
  });
