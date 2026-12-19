// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { normalizeIngredientName } from "../../domain/ingredients/normalize-ingredient-name.js";
import { publishIngredientUpdated } from "../../events/ingredients/publish-ingredient-updated.js";
import { replaceFoodIngredientSets } from "../../infrastructure/ingredients/replace-food-ingredient-sets.js";
import { updateFoodIngredientRow } from "../../infrastructure/ingredients/update-food-ingredient-row.js";
import type { IngredientChanges, IngredientRecord } from "../../types.js";
import { IngredientArchivedError } from "../errors/ingredient-archived-error.js";
import { IngredientVersionConflictError } from "../errors/ingredient-version-conflict-error.js";
import { loadEditableIngredient } from "./load-editable-ingredient.js";
import { getFoodIngredient } from "./get-food-ingredient.js";
import { runAsActor } from "../run-as-actor.js";
import { validateIngredientReferences } from "./validate-ingredient-references.js";

export const updateFoodIngredient = (
  db: ModuleDatabase,
  actorUserId: string,
  id: string,
  changes: IngredientChanges,
): Promise<IngredientRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const existing = await loadEditableIngredient(tx, actorUserId, id);
    if (existing.archivedAt !== null) {
      throw new IngredientArchivedError();
    }
    if (existing.version !== changes.version) {
      throw new IngredientVersionConflictError(existing.version);
    }
    await validateIngredientReferences(tx, {
      categoryCode: changes.categoryCode,
      nutrientCodes: (changes.nutrients ?? []).map((nutrient) => nutrient.code),
      allergenCodes: changes.allergenCodes ?? [],
      dietTypeCodes: changes.dietTypeCodes ?? [],
    });
    const updatedRows = await updateFoodIngredientRow(tx, id, changes.version, {
      name: changes.name,
      nameKey: changes.name === undefined ? undefined : normalizeIngredientName(changes.name),
      categoryCode: changes.categoryCode,
    });
    if (updatedRows === 0) {
      throw new IngredientVersionConflictError((await getFoodIngredient(tx, id)).version);
    }
    await replaceFoodIngredientSets(tx, id, changes);
    const ingredient = await getFoodIngredient(tx, id);
    await publishIngredientUpdated(tx, actorUserId, ingredient);
    return ingredient;
  });
