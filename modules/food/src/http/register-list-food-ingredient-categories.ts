// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listFoodIngredientCategories } from "../application/list-food-ingredient-categories.js";
import { parseRequestedLocale } from "./parse-requested-locale.js";
import type { FoodRouteContext } from "../types.js";

export const registerListFoodIngredientCategories = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/ingredient-categories",
    withUser(context.currentUserId, async (request, reply) =>
      reply.send(
        await listFoodIngredientCategories(
          context.db,
          parseRequestedLocale(request.headers["accept-language"]),
        ),
      ),
    ),
  );
};
