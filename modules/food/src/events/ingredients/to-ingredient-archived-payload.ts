// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientRecord } from "../../types.js";

export const toIngredientArchivedPayload = (ingredient: IngredientRecord) => ({
  ingredientId: ingredient.id,
  archivedAt: ingredient.archivedAt?.toISOString() ?? null,
  version: ingredient.version,
});
