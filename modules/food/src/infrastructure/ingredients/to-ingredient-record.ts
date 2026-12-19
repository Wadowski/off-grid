// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_LOCALES } from "../../constants.js";
import type {
  IngredientRecord,
  IngredientRow,
  IngredientTranslations,
  IngredientUnit,
  LocalizedNameRow,
} from "../../types.js";

const compareCodes = (left: string, right: string): number => left.localeCompare(right);

const isIngredientUnit = (unit: string): unit is IngredientUnit =>
  unit === "g" || unit === "ml" || unit === "piece";

const toTranslations = (rows: readonly LocalizedNameRow[]): IngredientTranslations =>
  Object.fromEntries(
    FOOD_LOCALES.flatMap((locale) => {
      const row = rows.find((candidate) => candidate.locale === locale);
      return row === undefined ? [] : [[locale, row.name]];
    }),
  );

export const toIngredientRecord = (row: IngredientRow): IngredientRecord => {
  if (!isIngredientUnit(row.unit)) {
    throw new Error("The stored ingredient unit is not a known unit.");
  }
  return {
    id: row.id,
    name: row.name,
    categoryCode: row.categoryCode,
    unit: row.unit,
    nutrients: row.nutrients
      .map((nutrient) => ({ code: nutrient.nutrientCode, amount: nutrient.amount.toNumber() }))
      .sort((left, right) => compareCodes(left.code, right.code)),
    allergenCodes: row.allergens.map((allergen) => allergen.allergenCode).sort(compareCodes),
    dietTypeCodes: row.dietTypes.map((dietType) => dietType.dietTypeCode).sort(compareCodes),
    translations: toTranslations(row.translations),
    createdBy: row.createdBy,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    version: row.version,
  };
};
