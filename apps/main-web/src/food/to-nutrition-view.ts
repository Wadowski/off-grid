// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toReferenceNames } from "../meals/to-reference-names.js";
import { ENERGY_CODE, MACRO_TILE_CODES, SALT_CODE } from "./constants.js";
import { formatNutritionNumber } from "./format-nutrition-number.js";
import { toNutritionBars } from "./to-nutrition-bars.js";
import { toNutritionMealRow } from "./to-nutrition-meal-row.js";
import { toNutritionRow } from "./to-nutrition-row.js";
import type { FoodMemberNutrition, FoodReferenceData, NutritionView } from "./types.js";

export const toNutritionView = (
  nutrition: FoodMemberNutrition,
  reference: FoodReferenceData,
): NutritionView => {
  const { totals, daysWithMeals } = nutrition;
  const energy = totals.find((total) => total.code === ENERGY_CODE);
  const energyRow = toNutritionRow(ENERGY_CODE, nutrition, reference);
  const energyUnit = reference.nutrients.find((nutrient) => nutrient.code === ENERGY_CODE)?.unit;
  const microCodes = reference.nutrients
    .filter((nutrient) => nutrient.group === "micro")
    .map((nutrient) => nutrient.code);
  return {
    energy: energyRow.total,
    averageEnergy:
      energy === undefined || daysWithMeals === 0
        ? undefined
        : formatNutritionNumber(Math.round(energy.amount / daysWithMeals)),
    daysWithMeals,
    mealCount: nutrition.mealCount,
    bars: toNutritionBars(nutrition.days),
    tiles: MACRO_TILE_CODES.map(({ code, detailCode }) => {
      const detail = toNutritionRow(detailCode, nutrition, reference);
      return {
        ...toNutritionRow(code, nutrition, reference),
        detailName: detail.name,
        detail: detail.total,
      };
    }),
    micros: [SALT_CODE, ...microCodes].map((code) => toNutritionRow(code, nutrition, reference)),
    meals: (nutrition.days[0]?.meals ?? []).map((meal) => toNutritionMealRow(meal, energyUnit)),
    partialMeals: nutrition.partialMeals,
    allergens: toReferenceNames(reference.allergens, nutrition.allergenCodes),
    dietTypes: nutrition.dietTypes.map(({ code, mealCount }) => ({
      name: reference.dietTypes.find((dietType) => dietType.code === code)?.name ?? code,
      mealCount,
    })),
  };
};
