// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findVersionIdsUsingIngredient = async (
  tx: ModuleTransaction,
  ingredientId: string,
): Promise<string[]> => {
  const rows = await tx.foodMealVersionIngredient.findMany({
    where: { ingredientId },
    distinct: ["mealVersionId"],
    select: { mealVersionId: true },
  });
  return rows.map((row) => row.mealVersionId);
};
