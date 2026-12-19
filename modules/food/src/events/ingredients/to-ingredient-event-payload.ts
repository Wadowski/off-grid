// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { IngredientRecord } from "../../types.js";

export const toIngredientEventPayload = (ingredient: IngredientRecord) => ({
  ingredientId: ingredient.id,
  name: ingredient.name,
  categoryCode: ingredient.categoryCode,
  unit: ingredient.unit,
  nutrients: ingredient.nutrients.map((nutrient) => ({
    code: nutrient.code,
    amount: nutrient.amount,
  })),
  allergenCodes: [...ingredient.allergenCodes],
  dietTypeCodes: [...ingredient.dietTypeCodes],
  archivedAt: ingredient.archivedAt === null ? null : ingredient.archivedAt.toISOString(),
  version: ingredient.version,
});
