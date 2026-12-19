// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodLocale, IngredientRecord } from "../../types.js";

export const toIngredientResponse = (ingredient: IngredientRecord, locale: FoodLocale) => ({
  id: ingredient.id,
  name: ingredient.translations[locale] ?? ingredient.name,
  categoryCode: ingredient.categoryCode,
  unit: ingredient.unit,
  nutrients: ingredient.nutrients,
  allergenCodes: ingredient.allergenCodes,
  dietTypeCodes: ingredient.dietTypeCodes,
  translations: ingredient.translations,
  createdBy: ingredient.createdBy,
  archivedAt: ingredient.archivedAt?.toISOString() ?? null,
  createdAt: ingredient.createdAt.toISOString(),
  updatedAt: ingredient.updatedAt.toISOString(),
  version: ingredient.version,
});
