// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { normalizeIngredientName } from "../../domain/ingredients/normalize-ingredient-name.js";
import { publishIngredientCreated } from "../../events/ingredients/publish-ingredient-created.js";
import { insertFoodIngredient } from "../../infrastructure/ingredients/insert-food-ingredient.js";
import { toIngredientRecord } from "../../infrastructure/ingredients/to-ingredient-record.js";
import type { IngredientRecord, NewIngredient } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { validateIngredientReferences } from "./validate-ingredient-references.js";

export const createFoodIngredient = (
  db: ModuleDatabase,
  actorUserId: string,
  input: NewIngredient,
): Promise<IngredientRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    await validateIngredientReferences(tx, {
      categoryCode: input.categoryCode,
      nutrientCodes: input.nutrients.map((nutrient) => nutrient.code),
      allergenCodes: input.allergenCodes,
      dietTypeCodes: input.dietTypeCodes,
    });
    const row = await insertFoodIngredient(tx, {
      ...input,
      id: randomUUID(),
      nameKey: normalizeIngredientName(input.name),
      createdBy: actorUserId,
    });
    const ingredient = toIngredientRecord(row);
    await publishIngredientCreated(tx, actorUserId, ingredient);
    return ingredient;
  });
