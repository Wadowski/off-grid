// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { runAsActorContext } from "@offgrid/db";
import type { ModuleDatabase } from "@offgrid/db";
import { parsePlanDate } from "../../domain/meal-plans/parse-plan-date.js";
import { summarizeMemberNutrition } from "../../domain/nutrition/summarize-member-nutrition.js";
import { findFoodNutrients } from "../../infrastructure/find-food-nutrients.js";
import { findMealPlansInRange } from "../../infrastructure/meal-plans/find-meal-plans-in-range.js";
import type { MealPlanActor, MemberNutritionRequest, MemberNutritionSummary } from "../../types.js";
import { loadMealPlanAudience } from "../meal-plans/load-meal-plan-audience.js";
import { listMemberPlannedMeals } from "./list-member-planned-meals.js";
import { listNutritionPlanOwners } from "./list-nutrition-plan-owners.js";
import { readNutritionOfVersions } from "./read-nutrition-of-versions.js";
import { requireNutritionMember } from "./require-nutrition-member.js";

export const getMemberNutrition = async (
  db: ModuleDatabase,
  actor: MealPlanActor,
  request: MemberNutritionRequest,
): Promise<MemberNutritionSummary> => {
  const { planned, macroCodes } = await runAsActorContext(db, actor, async (tx) => {
    const audience = await loadMealPlanAudience(tx, actor);
    requireNutritionMember(actor, audience, request.member);
    const plans = await findMealPlansInRange(
      tx,
      listNutritionPlanOwners(actor, request.member),
      parsePlanDate(request.from),
      parsePlanDate(request.to),
    );
    const nutrients = await findFoodNutrients(tx);
    return {
      planned: listMemberPlannedMeals(plans, audience, request.member, request.locale),
      macroCodes: nutrients
        .filter((nutrient) => nutrient.nutrientGroup === "macro")
        .map((nutrient) => nutrient.code),
    };
  });
  const meals = await readNutritionOfVersions(db, actor.userId, planned, (meal) => ({
    mealVersionId: meal.mealVersionId,
    servings: meal.versionServings,
  }));
  return summarizeMemberNutrition(request, meals, macroCodes);
};
