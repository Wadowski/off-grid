// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishIngredientArchived } from "../../events/ingredients/publish-ingredient-archived.js";
import { archiveFoodIngredientRow } from "../../infrastructure/ingredients/archive-food-ingredient-row.js";
import type { IngredientRecord } from "../../types.js";
import { loadEditableIngredient } from "./load-editable-ingredient.js";
import { getFoodIngredient } from "./get-food-ingredient.js";
import { runAsActor } from "../run-as-actor.js";

export const archiveFoodIngredient = (
  db: ModuleDatabase,
  actorUserId: string,
  id: string,
): Promise<IngredientRecord> =>
  runAsActor(db, actorUserId, async (tx) => {
    const existing = await loadEditableIngredient(tx, actorUserId, id);
    if (existing.archivedAt !== null) {
      return existing;
    }
    const archivedRows = await archiveFoodIngredientRow(tx, id);
    const ingredient = await getFoodIngredient(tx, id);
    if (archivedRows === 1) {
      await publishIngredientArchived(tx, actorUserId, ingredient);
    }
    return ingredient;
  });
