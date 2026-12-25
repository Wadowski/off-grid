// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanActor, MealPlanAudience } from "../../types.js";
import { MealPlanMemberNotFoundError } from "../errors/meal-plan-member-not-found-error.js";

export const requireNutritionMember = (
  actor: MealPlanActor,
  audience: MealPlanAudience,
  memberUserId: string,
): void => {
  if (memberUserId !== actor.userId && !audience.memberIds.includes(memberUserId)) {
    throw new MealPlanMemberNotFoundError();
  }
};
