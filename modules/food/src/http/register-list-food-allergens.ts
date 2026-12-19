// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listFoodAllergens } from "../application/list-food-allergens.js";
import { parseRequestedLocale } from "./parse-requested-locale.js";
import type { FoodRouteContext } from "../types.js";

export const registerListFoodAllergens = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/allergens",
    withUser(context.currentUserId, async (request, reply) =>
      reply.send(
        await listFoodAllergens(
          context.db,
          parseRequestedLocale(request.headers["accept-language"]),
        ),
      ),
    ),
  );
};
