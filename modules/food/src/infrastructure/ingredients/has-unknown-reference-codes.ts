// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { IngredientReferenceCodes } from "../../types.js";

const unique = (codes: readonly string[]): string[] => [...new Set(codes)];

const countKnown = async (
  find: (codes: string[]) => Promise<readonly unknown[]>,
  codes: readonly string[],
): Promise<number> => (codes.length === 0 ? 0 : (await find(unique(codes))).length);

export const hasUnknownReferenceCodes = async (
  tx: ModuleTransaction,
  references: IngredientReferenceCodes,
): Promise<boolean> => {
  const categoryCodes = references.categoryCode === undefined ? [] : [references.categoryCode];
  const known = await Promise.all([
    countKnown(
      (codes) => tx.foodIngredientCategory.findMany({ where: { code: { in: codes } } }),
      categoryCodes,
    ),
    countKnown(
      (codes) => tx.foodNutrient.findMany({ where: { code: { in: codes } } }),
      references.nutrientCodes,
    ),
    countKnown(
      (codes) => tx.foodAllergen.findMany({ where: { code: { in: codes } } }),
      references.allergenCodes,
    ),
    countKnown(
      (codes) => tx.foodDietType.findMany({ where: { code: { in: codes } } }),
      references.dietTypeCodes,
    ),
  ]);
  const requested = [
    categoryCodes,
    references.nutrientCodes,
    references.allergenCodes,
    references.dietTypeCodes,
  ].map((codes) => unique(codes).length);
  return known.some((count, index) => count !== requested[index]);
};
