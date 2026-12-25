// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toReferenceNames } from "../meals/to-reference-names.js";
import { ENERGY_CODE, MACRO_TILE_CODES, SALT_CODE } from "./constants.js";
import { formatNutritionNumber } from "./format-nutrition-number.js";
import { toNutritionAmount } from "./to-nutrition-amount.js";
import { toNutritionBars } from "./to-nutrition-bars.js";
import type { FoodMemberNutrition, FoodReferenceData, NutritionView } from "./types.js";

export const toNutritionView = (
  nutrition: FoodMemberNutrition,
  reference: FoodReferenceData,
): NutritionView => {
  const { totals, daysWithMeals } = nutrition;
  const nutrientOf = (code: string) =>
    reference.nutrients.find((nutrient) => nutrient.code === code);
  const nameOf = (code: string) => nutrientOf(code)?.name ?? code;
  const totalOf = (code: string) => toNutritionAmount(totals, code, nutrientOf(code)?.unit);
  const averageOf = (code: string) =>
    toNutritionAmount(totals, code, nutrientOf(code)?.unit, daysWithMeals);
  const energy = totals.find((total) => total.code === ENERGY_CODE);
  const microCodes = reference.nutrients
    .filter((nutrient) => nutrient.group === "micro")
    .map((nutrient) => nutrient.code);
  return {
    energy: totalOf(ENERGY_CODE),
    averageEnergy:
      energy === undefined || daysWithMeals === 0
        ? undefined
        : formatNutritionNumber(Math.round(energy.amount / daysWithMeals)),
    daysWithMeals,
    mealCount: nutrition.mealCount,
    bars: toNutritionBars(nutrition.days),
    tiles: MACRO_TILE_CODES.map(({ code, detailCode }) => ({
      code,
      name: nameOf(code),
      total: totalOf(code),
      average: averageOf(code),
      detailName: nameOf(detailCode),
      detail: totalOf(detailCode),
    })),
    micros: [SALT_CODE, ...microCodes].map((code) => ({
      code,
      name: nameOf(code),
      total: totalOf(code),
      average: averageOf(code),
    })),
    meals: (nutrition.days[0]?.meals ?? []).map((meal) => ({
      itemId: meal.itemId,
      mealId: meal.mealId,
      foodType: meal.foodType,
      title: meal.title,
      servings: meal.servings,
      energy:
        meal.energy === null
          ? { text: undefined, partial: false }
          : toNutritionAmount(
              [{ code: ENERGY_CODE, ...meal.energy }],
              ENERGY_CODE,
              nutrientOf(ENERGY_CODE)?.unit,
            ),
    })),
    partialMeals: nutrition.partialMeals,
    allergens: toReferenceNames(reference.allergens, nutrition.allergenCodes),
    dietTypes: nutrition.dietTypes.map(({ code, mealCount }) => ({
      name: reference.dietTypes.find((dietType) => dietType.code === code)?.name ?? code,
      mealCount,
    })),
  };
};
