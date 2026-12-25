// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { MealPlanAccessType } from "../../types.js";

export const writePlanAccess = async (
  tx: ModuleTransaction,
  familyId: string,
  memberUserId: string,
  accessType: MealPlanAccessType,
): Promise<void> => {
  await tx.foodMealPlanAccess.upsert({
    where: { familyId_memberUserId: { familyId, memberUserId } },
    create: { familyId, memberUserId, accessType },
    update: { accessType, updatedAt: new Date() },
  });
};
