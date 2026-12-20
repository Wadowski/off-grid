// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type {
  NutritionIngredientLine,
  NutritionUnit,
} from "../../domain/nutrition/compute-meal-version-nutrition.js";

export const findVersionIngredientLines = async (
  db: ModuleDatabase | ModuleTransaction,
  mealVersionId: string,
): Promise<NutritionIngredientLine[]> => {
  const rows = await db.foodMealVersionIngredient.findMany({
    where: { mealVersionId },
    orderBy: { sortOrder: "asc" },
    select: {
      quantity: true,
      ingredient: {
        select: {
          unit: true,
          nutrients: { select: { nutrientCode: true, amount: true } },
          allergens: { select: { allergenCode: true } },
          dietTypes: { select: { dietTypeCode: true } },
        },
      },
    },
  });
  return rows.map((row) => ({
    quantity: Number(row.quantity),
    unit: row.ingredient.unit as NutritionUnit,
    nutrients: row.ingredient.nutrients.map((nutrient) => ({
      code: nutrient.nutrientCode,
      amount: Number(nutrient.amount),
    })),
    allergenCodes: row.ingredient.allergens.map((allergen) => allergen.allergenCode),
    dietTypeCodes: row.ingredient.dietTypes.map((dietType) => dietType.dietTypeCode),
  }));
};
