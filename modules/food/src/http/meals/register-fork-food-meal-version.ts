// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealSchema, foodMealVersionParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { forkFoodMealVersion } from "../../application/meals/fork-food-meal-version.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";
import { toMealResponse } from "./to-meal-response.js";

export const registerForkFoodMealVersion = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.post(
    "/food/meals/:id/versions/:v/fork",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealVersionParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        const meal = await forkFoodMealVersion(context.db, userId, params.data.id, params.data.v);
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.code(201).send(foodMealSchema.parse(toMealResponse(meal, locale)));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
