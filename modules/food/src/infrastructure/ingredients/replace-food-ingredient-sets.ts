// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { IngredientSets } from "../../types.js";
import { toLocalizedNameRows } from "./to-localized-name-rows.js";

export const replaceFoodIngredientSets = async (
  tx: ModuleTransaction,
  ingredientId: string,
  sets: Partial<IngredientSets>,
): Promise<void> => {
  if (sets.nutrients !== undefined) {
    await tx.foodIngredientNutrient.deleteMany({ where: { ingredientId } });
    await tx.foodIngredientNutrient.createMany({
      data: sets.nutrients.map((nutrient) => ({
        ingredientId,
        nutrientCode: nutrient.code,
        amount: nutrient.amount,
      })),
    });
  }
  if (sets.allergenCodes !== undefined) {
    await tx.foodIngredientAllergen.deleteMany({ where: { ingredientId } });
    await tx.foodIngredientAllergen.createMany({
      data: sets.allergenCodes.map((allergenCode) => ({ ingredientId, allergenCode })),
    });
  }
  if (sets.dietTypeCodes !== undefined) {
    await tx.foodIngredientDietType.deleteMany({ where: { ingredientId } });
    await tx.foodIngredientDietType.createMany({
      data: sets.dietTypeCodes.map((dietTypeCode) => ({ ingredientId, dietTypeCode })),
    });
  }
  if (sets.translations !== undefined) {
    await tx.foodIngredientTranslation.deleteMany({ where: { ingredientId } });
    await tx.foodIngredientTranslation.createMany({
      data: toLocalizedNameRows(sets.translations).map((row) => ({ ingredientId, ...row })),
    });
  }
};
