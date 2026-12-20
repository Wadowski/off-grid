// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listFoodMealTypes } from "../../application/meal-types/list-food-meal-types.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";

export const registerListFoodMealTypes = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/meal-types",
    withUser(context.currentUserId, async (request, reply) =>
      reply.send(
        await listFoodMealTypes(
          context.db,
          parseRequestedLocale(request.headers["accept-language"]),
        ),
      ),
    ),
  );
};
