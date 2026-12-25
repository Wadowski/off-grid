// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findFamilyMemberIds } from "../../infrastructure/meal-plans/find-family-member-ids.js";
import type { MealPlanAssigneeInput, MealPlanOwner } from "../../types.js";
import { MealPlanAssigneeUnknownError } from "../errors/meal-plan-assignee-unknown-error.js";
import { MealPlanPersonalAssigneesError } from "../errors/meal-plan-personal-assignees-error.js";

export const resolveAssignees = async (
  tx: ModuleTransaction,
  owner: MealPlanOwner,
  assignees: readonly MealPlanAssigneeInput[],
): Promise<{ familyId: string; assignees: readonly MealPlanAssigneeInput[] }> => {
  if (owner.familyId === null) {
    throw new MealPlanPersonalAssigneesError();
  }
  const memberIds = await findFamilyMemberIds(tx, owner.familyId);
  if (assignees.some((assignee) => !memberIds.includes(assignee.userId))) {
    throw new MealPlanAssigneeUnknownError();
  }
  return { familyId: owner.familyId, assignees };
};
