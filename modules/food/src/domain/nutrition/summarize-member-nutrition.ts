// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MemberNutritionSummary, PlannedMealNutrition } from "../../types.js";
import { countDietTypes } from "./count-diet-types.js";
import { lacksFullValue } from "./lacks-full-value.js";
import { listPlanDates } from "./list-plan-dates.js";
import { sumMemberNutrients } from "./sum-member-nutrients.js";
import { toNutritionMeal } from "./to-nutrition-meal.js";

export const summarizeMemberNutrition = (
  range: { readonly from: string; readonly to: string },
  plannedMeals: readonly PlannedMealNutrition[],
  macroCodes: readonly string[],
): MemberNutritionSummary => {
  const meals = [...plannedMeals].sort(
    (left, right) =>
      left.date.localeCompare(right.date) ||
      left.startTime.localeCompare(right.startTime) ||
      left.itemId.localeCompare(right.itemId),
  );
  const days = listPlanDates(range.from, range.to).map((date) => {
    const mealsOfDay = meals.filter((meal) => meal.date === date);
    return {
      date,
      nutrients: sumMemberNutrients(mealsOfDay),
      meals: mealsOfDay.map(toNutritionMeal),
    };
  });
  return {
    days,
    totals: sumMemberNutrients(meals),
    daysWithMeals: days.filter((day) => day.meals.length > 0).length,
    mealCount: meals.length,
    partialMeals: meals
      .filter((meal) => macroCodes.some((code) => lacksFullValue(meal, code)))
      .map(({ date, title }) => ({ date, title })),
    allergenCodes: [...new Set(meals.flatMap((meal) => meal.nutrition.allergenCodes))].sort(),
    dietTypes: countDietTypes(meals),
  };
};
