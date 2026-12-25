// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { runAsActorContext } from "@offgrid/db";
import type { ModuleDatabase } from "@offgrid/db";
import { findDisplayNames } from "../../infrastructure/meal-plans/find-display-names.js";
import { findFamilyMemberIds } from "../../infrastructure/meal-plans/find-family-member-ids.js";
import { findPlanAccess } from "../../infrastructure/meal-plans/find-plan-access.js";
import { writePlanAccess } from "../../infrastructure/meal-plans/write-plan-access.js";
import type { MealPlanAccessType, MealPlanActor, MealPlanMemberAccess } from "../../types.js";
import { MealPlanAdminRequiredError } from "../errors/meal-plan-admin-required-error.js";
import { MealPlanMemberNotFoundError } from "../errors/meal-plan-member-not-found-error.js";
import { requireActiveFamilyId } from "../meal-plans/require-active-family-id.js";

export const setMealPlanAccess = (
  db: ModuleDatabase,
  actor: MealPlanActor,
  memberUserId: string,
  access: MealPlanAccessType,
): Promise<MealPlanMemberAccess> =>
  runAsActorContext(db, actor, async (tx) => {
    const familyId = requireActiveFamilyId(actor);
    const own = await findPlanAccess(tx, familyId, actor.userId);
    if (!own.isMember || !own.isAdmin) {
      throw new MealPlanAdminRequiredError();
    }
    if (!(await findFamilyMemberIds(tx, familyId)).includes(memberUserId)) {
      throw new MealPlanMemberNotFoundError();
    }
    await writePlanAccess(tx, familyId, memberUserId, access);
    const names = await findDisplayNames(tx, [memberUserId]);
    return { userId: memberUserId, displayName: names.get(memberUserId) ?? null, access };
  });
