// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "./types.js";
import { registerFoodMealRoutes } from "./http/meals/register-food-meal-routes.js";
import { registerFoodMealPlanAccessRoutes } from "./http/meal-plan-access/register-food-meal-plan-access-routes.js";
import { registerFoodMealPlanRoutes } from "./http/meal-plans/register-food-meal-plan-routes.js";
import { registerFoodMealTypeRoutes } from "./http/meal-types/register-food-meal-type-routes.js";
import { registerFoodIngredientRoutes } from "./http/ingredients/register-food-ingredient-routes.js";
import { registerCreateFoodIngredientCategory } from "./http/register-create-food-ingredient-category.js";
import { registerListFoodAllergens } from "./http/register-list-food-allergens.js";
import { registerListFoodDietTypes } from "./http/register-list-food-diet-types.js";
import { registerListFoodIngredientCategories } from "./http/register-list-food-ingredient-categories.js";
import { registerListFoodNutrients } from "./http/register-list-food-nutrients.js";
import { registerListFoodUnits } from "./http/register-list-food-units.js";
import { registerGetFoodMealVersionNutrition } from "./http/nutrition/register-get-food-meal-version-nutrition.js";
import { registerGetFoodNutrition } from "./http/nutrition/register-get-food-nutrition.js";
import { registerFoodSubscribers } from "./events/register-food-subscribers.js";

export const foodModule = {
  name: "food",
  registerRoutes: (api: FastifyInstance, context: FoodRouteContext): void => {
    registerListFoodUnits(api, context);
    registerListFoodNutrients(api, context);
    registerListFoodAllergens(api, context);
    registerListFoodDietTypes(api, context);
    registerListFoodIngredientCategories(api, context);
    registerCreateFoodIngredientCategory(api, context);
    registerFoodIngredientRoutes(api, context);
    registerFoodMealTypeRoutes(api, context);
    registerFoodMealRoutes(api, context);
    registerFoodMealPlanRoutes(api, context);
    registerFoodMealPlanAccessRoutes(api, context);
    registerGetFoodMealVersionNutrition(api, context);
    registerGetFoodNutrition(api, context);
  },
  registerSubscribers: registerFoodSubscribers,
};
