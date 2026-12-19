// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listFoodNutrients } from "../application/list-food-nutrients.js";
import { parseRequestedLocale } from "./parse-requested-locale.js";
import type { FoodRouteContext } from "../types.js";

export const registerListFoodNutrients = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/nutrients",
    withUser(context.currentUserId, async (request, reply) =>
      reply.send(
        await listFoodNutrients(
          context.db,
          parseRequestedLocale(request.headers["accept-language"]),
        ),
      ),
    ),
  );
};
