// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const archiveFoodIngredientRow = async (
  tx: ModuleTransaction,
  id: string,
): Promise<number> => {
  const now = new Date();
  const result = await tx.foodIngredient.updateMany({
    where: { id, archivedAt: null },
    data: { archivedAt: now, updatedAt: now, version: { increment: 1 } },
  });
  return result.count;
};
