// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findDisplayNames } from "../../infrastructure/meal-plans/find-display-names.js";
import { findFamilyMemberIds } from "../../infrastructure/meal-plans/find-family-member-ids.js";
import type { MealPlanActor, MealPlanAudience } from "../../types.js";

export const loadMealPlanAudience = async (
  tx: ModuleTransaction,
  actor: MealPlanActor,
): Promise<MealPlanAudience> => {
  const memberIds = actor.familyId === null ? [] : await findFamilyMemberIds(tx, actor.familyId);
  const displayNames = await findDisplayNames(tx, [actor.userId, ...memberIds]);
  return { memberIds, displayNames };
};
