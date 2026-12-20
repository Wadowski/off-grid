// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const bumpFoodMealRowVersion = async (tx: ModuleTransaction, id: string): Promise<void> => {
  await tx.foodMeal.update({
    where: { id },
    data: { version: { increment: 1 }, updatedAt: new Date() },
  });
};
