// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { insertFoodMealType } from "../../infrastructure/meal-types/insert-food-meal-type.js";
import type { CreateCodedNameOutcome } from "../../types.js";
import { createCodedName } from "../create-coded-name.js";

export const createFoodMealType = (
  db: ModuleDatabase,
  actorUserId: string,
  name: string,
): Promise<CreateCodedNameOutcome> =>
  createCodedName((row) => insertFoodMealType(db, row), actorUserId, name);
