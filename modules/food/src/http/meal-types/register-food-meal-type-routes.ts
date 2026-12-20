// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "../../types.js";
import { registerCreateFoodMealType } from "./register-create-food-meal-type.js";
import { registerListFoodMealTypes } from "./register-list-food-meal-types.js";

export const registerFoodMealTypeRoutes = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  registerListFoodMealTypes(api, context);
  registerCreateFoodMealType(api, context);
};
