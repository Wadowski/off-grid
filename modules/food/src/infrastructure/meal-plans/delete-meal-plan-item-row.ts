// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteMealPlanItemRow = async (
  tx: ModuleTransaction,
  itemId: string,
): Promise<number> => {
  const result = await tx.foodMealPlanItem.deleteMany({ where: { id: itemId } });
  return result.count;
};
