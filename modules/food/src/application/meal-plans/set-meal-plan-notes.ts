// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { findMealPlanByDate } from "../../infrastructure/meal-plans/find-meal-plan-by-date.js";
import { updateMealPlanNotesRow } from "../../infrastructure/meal-plans/update-meal-plan-notes-row.js";
import { toMealPlanRecord } from "../../infrastructure/meal-plans/to-meal-plan-record.js";
import type { MealPlanActor, MealPlanRecord, SetMealPlanNotesRequest } from "../../types.js";
import { MealPlanNotFoundError } from "../errors/meal-plan-not-found-error.js";
import { MealPlanRevisionConflictError } from "../errors/meal-plan-revision-conflict-error.js";
import { runAsFamilyActor } from "../run-as-family-actor.js";
import { loadMealPlanAudience } from "./load-meal-plan-audience.js";
import { requireEditAccess } from "./require-edit-access.js";
import { resolveMealPlanOwner } from "./resolve-meal-plan-owner.js";

export const setMealPlanNotes = (
  db: ModuleDatabase,
  actor: MealPlanActor,
  date: string,
  request: SetMealPlanNotesRequest,
): Promise<MealPlanRecord> =>
  runAsFamilyActor(db, actor, async (tx) => {
    const owner = resolveMealPlanOwner(actor, request.scope ?? "personal");
    await requireEditAccess(tx, actor, owner);
    const plan = await findMealPlanByDate(tx, owner, parsePlanDate(date));
    if (plan === null) {
      throw new MealPlanNotFoundError();
    }
    const updated = await updateMealPlanNotesRow(tx, plan.id, request.version, request.notes);
    if (updated === 0) {
      throw new MealPlanRevisionConflictError(plan.version);
    }
    const refreshed = await findMealPlanByDate(tx, owner, parsePlanDate(date));
    if (refreshed === null) {
      throw new MealPlanNotFoundError();
    }
    return toMealPlanRecord(refreshed, await loadMealPlanAudience(tx, actor), true);
  });
