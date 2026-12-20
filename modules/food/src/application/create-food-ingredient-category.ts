// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { insertFoodIngredientCategory } from "../infrastructure/insert-food-ingredient-category.js";
import type { CreateCodedNameOutcome } from "../types.js";
import { createCodedName } from "./create-coded-name.js";

export const createFoodIngredientCategory = (
  db: ModuleDatabase,
  actorUserId: string,
  name: string,
): Promise<CreateCodedNameOutcome> =>
  createCodedName((row) => insertFoodIngredientCategory(db, row), actorUserId, name);
