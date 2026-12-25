// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ENERGY_CODE } from "./constants.js";
import { formatNutritionNumber } from "./format-nutrition-number.js";
import type { FoodMemberNutrition, NutritionBar } from "./types.js";

export const toNutritionBars = (days: FoodMemberNutrition["days"]): NutritionBar[] => {
  const energies = days.map((day) => day.nutrients.find((total) => total.code === ENERGY_CODE));
  const largest = Math.max(0, ...energies.map((energy) => energy?.amount ?? 0));
  return days.map((day, index) => {
    const energy = energies[index];
    return {
      date: day.date,
      valueText:
        energy === undefined ? undefined : formatNutritionNumber(Math.round(energy.amount)),
      ratio: largest === 0 ? 0 : (energy?.amount ?? 0) / largest,
      partial: energy?.partial ?? false,
      hasMeals: day.meals.length > 0,
    };
  });
};
