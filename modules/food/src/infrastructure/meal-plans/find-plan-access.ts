// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealPlanAccessTypeSchema } from "@offgrid/contracts";
import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealPlanMembership } from "../../types.js";

export const findPlanAccess = async (
  db: ModuleDatabase | ModuleTransaction,
  familyId: string,
  userId: string,
): Promise<MealPlanMembership> => {
  const membership = await db.foodFamilyMembership.findUnique({
    where: { familyId_userId: { familyId, userId } },
    select: { isMember: true },
  });
  const role = await db.foodFamilyMemberRole.findUnique({
    where: { familyId_userId: { familyId, userId } },
    select: { isAdmin: true },
  });
  const access = await db.foodMealPlanAccess.findUnique({
    where: { familyId_memberUserId: { familyId, memberUserId: userId } },
    select: { accessType: true },
  });
  return {
    isMember: membership?.isMember ?? false,
    isAdmin: role?.isAdmin ?? false,
    accessType: access === null ? null : foodMealPlanAccessTypeSchema.parse(access.accessType),
  };
};
