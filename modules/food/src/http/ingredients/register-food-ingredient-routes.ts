// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "../../types.js";
import { registerCreateFoodIngredient } from "./register-create-food-ingredient.js";
import { registerGetFoodIngredient } from "./register-get-food-ingredient.js";

export const registerFoodIngredientRoutes = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  registerCreateFoodIngredient(api, context);
  registerGetFoodIngredient(api, context);
};
