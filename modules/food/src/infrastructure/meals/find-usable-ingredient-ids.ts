// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findUsableIngredientIds = async (
  tx: ModuleTransaction,
  ingredientIds: readonly string[],
): Promise<string[]> => {
  const rows = await tx.foodIngredient.findMany({
    where: { id: { in: [...ingredientIds] }, archivedAt: null },
    select: { id: true },
  });
  return rows.map((row) => row.id);
};
