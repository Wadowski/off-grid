// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { NutrientRow } from "../types.js";

export const findFoodNutrients = async (
  db: ModuleDatabase | ModuleTransaction,
): Promise<readonly NutrientRow[]> =>
  db.foodNutrient.findMany({
    orderBy: { sortOrder: "asc" },
    include: { translations: true },
  });
