// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { resolvePlanAccess } from "../../domain/meal-plans/resolve-plan-access.js";
import { findPlanAccess } from "../../infrastructure/meal-plans/find-plan-access.js";
import type { MealPlanActor, MealPlanOwner } from "../../types.js";
import { MealPlanForbiddenError } from "../errors/meal-plan-forbidden-error.js";

export const requireEditAccess = async (
  tx: ModuleTransaction,
  actor: MealPlanActor,
  owner: MealPlanOwner,
): Promise<void> => {
  if (owner.familyId === null) {
    return;
  }
  const membership = await findPlanAccess(tx, owner.familyId, actor.userId);
  if (resolvePlanAccess(membership) !== "edit") {
    throw new MealPlanForbiddenError();
  }
};
