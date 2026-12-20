// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "../../types.js";
import { registerArchiveFoodMeal } from "./register-archive-food-meal.js";
import { registerCreateFoodMeal } from "./register-create-food-meal.js";
import { registerForkFoodMealVersion } from "./register-fork-food-meal-version.js";
import { registerGetFoodMeal } from "./register-get-food-meal.js";
import { registerGetFoodMealVersion } from "./register-get-food-meal-version.js";
import { registerPublishFoodMealVersion } from "./register-publish-food-meal-version.js";
import { registerSearchFoodMeals } from "./register-search-food-meals.js";
import { registerSetFoodMealTypes } from "./register-set-food-meal-types.js";

export const registerFoodMealRoutes = (api: FastifyInstance, context: FoodRouteContext): void => {
  registerCreateFoodMeal(api, context);
  registerSearchFoodMeals(api, context);
  registerGetFoodMeal(api, context);
  registerGetFoodMealVersion(api, context);
  registerPublishFoodMealVersion(api, context);
  registerForkFoodMealVersion(api, context);
  registerArchiveFoodMeal(api, context);
  registerSetFoodMealTypes(api, context);
};
