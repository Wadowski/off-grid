// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";
import type { MealRow } from "../../types.js";
import { MEAL_INCLUDE } from "../../constants.js";

export const findFoodMeal = (
  db: ModuleDatabase | ModuleTransaction,
  id: string,
): Promise<MealRow | null> => db.foodMeal.findUnique({ where: { id }, include: MEAL_INCLUDE });
