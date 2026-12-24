// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealPlanAccessTypeSchema } from "@offgrid/contracts";
import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealPlanAccessType } from "../../types.js";

export const findPlanAccessTypes = async (
  db: ModuleDatabase | ModuleTransaction,
  familyId: string,
): Promise<Map<string, MealPlanAccessType>> => {
  const rows = await db.foodMealPlanAccess.findMany({
    where: { familyId },
    select: { memberUserId: true, accessType: true },
  });
  return new Map(
    rows.map((row) => [row.memberUserId, foodMealPlanAccessTypeSchema.parse(row.accessType)]),
  );
};
