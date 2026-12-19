// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { createFoodIngredient } from "../src/application/ingredients/create-food-ingredient.js";
import type { FoodTestDatabase } from "./types.js";

export const createTestIngredient = async (
  db: FoodTestDatabase,
  name = "Oats",
  creatorId = randomUUID(),
): Promise<string> =>
  (
    await createFoodIngredient(db.db, creatorId, {
      name,
      categoryCode: "grains",
      unit: "g",
      nutrients: [],
      allergenCodes: [],
      dietTypeCodes: [],
      translations: {},
    })
  ).id;
