// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "../../types.js";
import { registerListFoodMealPlanAccess } from "./register-list-food-meal-plan-access.js";
import { registerSetFoodMealPlanAccess } from "./register-set-food-meal-plan-access.js";

export const registerFoodMealPlanAccessRoutes = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  registerListFoodMealPlanAccess(api, context);
  registerSetFoodMealPlanAccess(api, context);
};
