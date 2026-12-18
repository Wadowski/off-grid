// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { FoodRouteContext } from "./types.js";
import { registerListFoodUnits } from "./http/register-list-food-units.js";

export const foodModule = {
  name: "food",
  registerRoutes: (api: FastifyInstance, context: FoodRouteContext): void => {
    registerListFoodUnits(api, context);
  },
};
