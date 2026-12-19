// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { IngredientRowFields } from "../../types.js";

export const updateFoodIngredientRow = async (
  tx: ModuleTransaction,
  id: string,
  expectedVersion: number,
  fields: IngredientRowFields,
): Promise<number> => {
  const result = await tx.foodIngredient.updateMany({
    where: { id, version: expectedVersion, archivedAt: null },
    data: {
      name: fields.name,
      nameKey: fields.nameKey,
      categoryCode: fields.categoryCode,
      version: { increment: 1 },
      updatedAt: new Date(),
    },
  });
  return result.count;
};
