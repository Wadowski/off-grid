// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { IngredientRow } from "../../types.js";

export const findFoodIngredient = (
  db: ModuleDatabase | ModuleTransaction,
  id: string,
): Promise<IngredientRow | null> =>
  db.foodIngredient.findUnique({
    where: { id },
    include: { nutrients: true, allergens: true, dietTypes: true, translations: true },
  });
