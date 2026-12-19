// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { IngredientInsert, IngredientRow } from "../../types.js";
import { toLocalizedNameRows } from "./to-localized-name-rows.js";

export const insertFoodIngredient = (
  tx: ModuleTransaction,
  ingredient: IngredientInsert,
): Promise<IngredientRow> =>
  tx.foodIngredient.create({
    data: {
      id: ingredient.id,
      name: ingredient.name,
      nameKey: ingredient.nameKey,
      categoryCode: ingredient.categoryCode,
      unit: ingredient.unit,
      createdBy: ingredient.createdBy,
      nutrients: {
        create: ingredient.nutrients.map((nutrient) => ({
          nutrientCode: nutrient.code,
          amount: nutrient.amount,
        })),
      },
      allergens: { create: ingredient.allergenCodes.map((allergenCode) => ({ allergenCode })) },
      dietTypes: { create: ingredient.dietTypeCodes.map((dietTypeCode) => ({ dietTypeCode })) },
      translations: { create: toLocalizedNameRows(ingredient.translations) },
    },
    include: { nutrients: true, allergens: true, dietTypes: true, translations: true },
  });
