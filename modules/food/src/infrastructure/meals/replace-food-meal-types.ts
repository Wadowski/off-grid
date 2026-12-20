// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const replaceFoodMealTypes = async (
  tx: ModuleTransaction,
  mealId: string,
  typeCodes: readonly string[],
): Promise<void> => {
  await tx.foodMealMealType.deleteMany({ where: { mealId } });
  await tx.foodMealMealType.createMany({
    data: typeCodes.map((mealTypeCode) => ({ mealId, mealTypeCode })),
  });
};
