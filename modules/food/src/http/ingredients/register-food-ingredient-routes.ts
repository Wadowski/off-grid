// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "../../types.js";
import { registerArchiveFoodIngredient } from "./register-archive-food-ingredient.js";
import { registerCreateFoodIngredient } from "./register-create-food-ingredient.js";
import { registerGetFoodIngredient } from "./register-get-food-ingredient.js";
import { registerSearchFoodIngredients } from "./register-search-food-ingredients.js";
import { registerUpdateFoodIngredient } from "./register-update-food-ingredient.js";

export const registerFoodIngredientRoutes = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  registerCreateFoodIngredient(api, context);
  registerSearchFoodIngredients(api, context);
  registerGetFoodIngredient(api, context);
  registerUpdateFoodIngredient(api, context);
  registerArchiveFoodIngredient(api, context);
};
