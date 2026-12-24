// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { resolvePlanAccess } from "../../domain/meal-plans/resolve-plan-access.js";
import { findDisplayNames } from "../../infrastructure/meal-plans/find-display-names.js";
import { findFamilyMemberIds } from "../../infrastructure/meal-plans/find-family-member-ids.js";
import { findPlanAccess } from "../../infrastructure/meal-plans/find-plan-access.js";
import { findPlanAccessTypes } from "../../infrastructure/meal-plans/find-plan-access-types.js";
import type { MealPlanActor, MealPlanMemberAccess } from "../../types.js";
import { MealPlanForbiddenError } from "../errors/meal-plan-forbidden-error.js";
import { requireActiveFamilyId } from "../meal-plans/require-active-family-id.js";
import { runAsFamilyActor } from "../run-as-family-actor.js";

export const listMealPlanAccess = (
  db: ModuleDatabase,
  actor: MealPlanActor,
): Promise<MealPlanMemberAccess[]> =>
  runAsFamilyActor(db, actor, async (tx) => {
    const familyId = requireActiveFamilyId(actor);
    if (resolvePlanAccess(await findPlanAccess(tx, familyId, actor.userId)) === "none") {
      throw new MealPlanForbiddenError();
    }
    const memberIds = await findFamilyMemberIds(tx, familyId);
    const names = await findDisplayNames(tx, memberIds);
    const accessTypes = await findPlanAccessTypes(tx, familyId);
    return memberIds.map((userId) => ({
      userId,
      displayName: names.get(userId) ?? null,
      access: accessTypes.get(userId) ?? "edit",
    }));
  });
