// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const updateMealPlanNotesRow = async (
  tx: ModuleTransaction,
  planId: string,
  expectedVersion: number,
  notes: string | null,
): Promise<number> => {
  const result = await tx.foodMealPlan.updateMany({
    where: { id: planId, version: expectedVersion },
    data: { notes, version: { increment: 1 }, updatedAt: new Date() },
  });
  return result.count;
};
