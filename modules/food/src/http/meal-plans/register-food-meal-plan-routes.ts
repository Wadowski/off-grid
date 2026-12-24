// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "../../types.js";
import { registerAddFoodMealPlanItem } from "./register-add-food-meal-plan-item.js";
import { registerListFoodMealPlans } from "./register-list-food-meal-plans.js";
import { registerMoveFoodMealPlanItem } from "./register-move-food-meal-plan-item.js";
import { registerRemoveFoodMealPlanItem } from "./register-remove-food-meal-plan-item.js";
import { registerSetFoodMealPlanItemAssignees } from "./register-set-food-meal-plan-item-assignees.js";
import { registerSetFoodMealPlanNotes } from "./register-set-food-meal-plan-notes.js";
import { registerUpdateFoodMealPlanItem } from "./register-update-food-meal-plan-item.js";

export const registerFoodMealPlanRoutes = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  registerListFoodMealPlans(api, context);
  registerAddFoodMealPlanItem(api, context);
  registerUpdateFoodMealPlanItem(api, context);
  registerMoveFoodMealPlanItem(api, context);
  registerRemoveFoodMealPlanItem(api, context);
  registerSetFoodMealPlanNotes(api, context);
  registerSetFoodMealPlanItemAssignees(api, context);
};
