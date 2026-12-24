// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanAccessLevel, MealPlanMembership } from "../../types.js";

export const resolvePlanAccess = (membership: MealPlanMembership): MealPlanAccessLevel => {
  if (!membership.isMember) {
    return "none";
  }
  return membership.accessType ?? "edit";
};
