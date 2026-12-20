// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findVersionIdsUsingIngredient } from "../../infrastructure/nutrition/find-version-ids-using-ingredient.js";
import { computeVersionNutrition } from "./compute-version-nutrition.js";

// Rebuilds the cache of every version, archived or not, that uses the ingredient.
export const recomputeNutritionForIngredient = async (
  tx: ModuleTransaction,
  ingredientId: string,
): Promise<void> => {
  const versionIds = await findVersionIdsUsingIngredient(tx, ingredientId);
  for (const versionId of versionIds) {
    const version = await tx.foodMealVersion.findUniqueOrThrow({
      where: { id: versionId },
      select: { servings: true },
    });
    await computeVersionNutrition(tx, versionId, version.servings);
  }
};
